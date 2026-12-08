#!/usr/bin/env python3
"""Plan or upload one reviewed macOS source to a private Backblaze B2 bucket."""

import argparse
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys

DEFAULT_MAX_BYTES = 32 * 1024 * 1024
SLUG = re.compile(r"[a-z0-9][a-z0-9_-]{0,62}")
DESTINATION = re.compile(r"(?P<remote>[a-zA-Z0-9_-]+):(?P<bucket>[a-z0-9][a-z0-9-]{4,62})")
REGION = re.compile(r"[a-z]{2}-[a-z]+-[0-9]{3}")
SKIP_NAMES = {
    "auth.json", "cookies", "credentials", "id_dsa", "id_ecdsa", "id_ed25519",
    "id_rsa", "keychain", "known_hosts", "library", "login data",
    "node_modules", "private_key", "secrets", "sessions", "session", "tmp", "venv",
}
SKIP_TERMS = re.compile(r"(?:^|[_. -])(?:credentials?|secrets?|cookies?|keychain|tokens?)(?:[_. -]|$)")
SKIP_SUFFIXES = {
    ".db", ".db-shm", ".db-wal", ".key", ".keychain", ".keychain-db", ".log",
    ".kdbx", ".p8", ".p12", ".pem", ".pfx", ".ppk", ".sqlite", ".sqlite-shm", ".sqlite-wal",
    ".sqlite3", ".sqlite3-shm", ".sqlite3-wal", ".tmp",
}
EXPORT_SUFFIXES = {".md", ".txt"}


def excluded_name(name):
    normalized = name.casefold()
    return (
        normalized.startswith(".")
        or normalized in SKIP_NAMES
        or SKIP_TERMS.search(normalized) is not None
        or Path(normalized).suffix in SKIP_SUFFIXES
        or any(ord(character) < 32 or ord(character) == 127 for character in name)
    )


def validate_root(path):
    root = path.expanduser().absolute()
    if root.resolve(strict=True) != root or not root.is_dir():
        raise ValueError("Select a real source directory with no symlink components.")
    if Path.home().resolve().is_relative_to(root):
        raise ValueError("Select a narrower reviewed source folder.")
    if excluded_name(root.name) or any(
        excluded_name(part) for part in root.parts[1:-1] if part.casefold() != "tmp"
    ):
        raise ValueError("The source path includes an excluded directory.")
    return root


def raise_walk_error(error):
    raise error


def inventory(root, kind):
    files = []
    total_bytes = 0
    for directory, subdirectories, names in os.walk(root, followlinks=False, onerror=raise_walk_error):
        current = Path(directory)
        subdirectories[:] = sorted(
            name for name in subdirectories
            if not excluded_name(name) and not (current / name).is_symlink()
        )
        for name in sorted(names):
            if excluded_name(name):
                continue
            path = current / name
            if kind == "agent-export" and path.suffix.casefold() not in EXPORT_SUFFIXES:
                continue
            metadata = path.lstat()
            if not stat.S_ISREG(metadata.st_mode) or metadata.st_nlink != 1:
                continue
            files.append(path.relative_to(root).as_posix())
            total_bytes += metadata.st_size
    return sorted(files), total_bytes


def object_prefix(kind, workspace, project, source_id):
    prefix = "archive" if kind == "desktop" else "knowledge-inbox"
    return f"{prefix}/{workspace}/{project}/{source_id}"


def rclone_environment():
    # Credentials come from the selected config. Preserve only the config
    # decryption passphrase if it was supplied by the host's credential store.
    return {
        name: value for name, value in os.environ.items()
        if not name.startswith("RCLONE_") or name == "RCLONE_CONFIG_PASS"
    }


def validate_rclone_config(config):
    path = config.expanduser().absolute()
    info = path.lstat()
    if not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid() or (info.st_mode & 0o077):
        raise ValueError("Use an owner-only rclone configuration file.")
    return path


def upload(root, files, destination, prefix, region, config, max_bytes):
    endpoint = f"https://s3.{region}.backblazeb2.com"
    remote = destination.split(":", 1)[0]
    environment = rclone_environment()
    base_command = ["rclone", "--config", str(config), "--ask-password=false"]
    configured = subprocess.run(
        base_command + ["listremotes", "--json"],
        env=environment, capture_output=True, check=True, timeout=30,
    )
    if not any(
        row.get("name") == remote and row.get("type") == "s3"
        for row in json.loads(configured.stdout)
    ):
        raise ValueError("The selected remote must be a configured S3 remote.")
    copy_command = base_command + [
        "copy", str(root), f"{destination}/{prefix}",
        "--files-from-raw", "-", "--skip-links",
        "--s3-provider", "Backblaze",
        "--s3-region", region, "--s3-endpoint", endpoint,
        "--s3-env-auth=false", "--s3-no-check-bucket",
        "--s3-acl", "private",
        "--checksum", "--transfers", "2", "--checkers", "2",
        "--max-transfer", f"{max_bytes}B", "--cutoff-mode", "CAUTIOUS",
        "--retries", "2", "--low-level-retries", "2",
        "--contimeout", "15s", "--timeout", "2m",
    ]
    subprocess.run(
        copy_command, input=("\n".join(files) + "\n").encode("utf-8"),
        env=environment, capture_output=True, check=True,
    )


def parse_arguments(argv):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--kind", choices=("desktop", "agent-export"), required=True)
    parser.add_argument("--workspace", required=True)
    parser.add_argument("--project", required=True)
    parser.add_argument("--source-id", required=True)
    parser.add_argument("--max-bytes", type=int, default=DEFAULT_MAX_BYTES)
    parser.add_argument("--upload", action="store_true", help="Apply after private-bucket and budget verification.")
    parser.add_argument("--destination", metavar="REMOTE:BUCKET")
    parser.add_argument("--region")
    parser.add_argument("--rclone-config", type=Path)
    args = parser.parse_args(argv)
    if not all(SLUG.fullmatch(value) for value in (args.workspace, args.project, args.source_id)):
        parser.error("Workspace, project, and source ID must be lowercase slugs.")
    if args.max_bytes < 1:
        parser.error("The byte limit must be positive.")
    if args.upload and not (
        DESTINATION.fullmatch(args.destination or "")
        and REGION.fullmatch(args.region or "")
        and args.rclone_config
    ):
        parser.error("Upload requires a valid destination, actual B2 region, and private rclone config.")
    return args


def main(argv=None):
    args = parse_arguments(argv)
    try:
        root = validate_root(args.source)
        files, total_bytes = inventory(root, args.kind)
        prefix = object_prefix(args.kind, args.workspace, args.project, args.source_id)
        print(json.dumps({
            "mode": "upload" if args.upload else "plan",
            "prefix": prefix,
            "file_count": len(files),
            "source_bytes": total_bytes,
            "within_batch_limit": total_bytes <= args.max_bytes,
        }))
        if args.upload and files:
            if total_bytes > args.max_bytes:
                raise ValueError("The selected source exceeds the batch byte limit.")
            config = validate_rclone_config(args.rclone_config)
            upload(root, files, args.destination, prefix, args.region, config, args.max_bytes)
        return 0
    except subprocess.CalledProcessError as error:
        print(f"rclone exited with status {error.returncode}. Verify the selected remote and B2 access locally.", file=sys.stderr)
    except (FileNotFoundError, PermissionError, UnicodeError, subprocess.TimeoutExpired, json.JSONDecodeError):
        print("Cannot read the source/configuration or start an authorized rclone job.", file=sys.stderr)
    except ValueError as error:
        print(error, file=sys.stderr)
    except OSError:
        print("Source inspection failed or the source changed. Recheck the folder before retrying.", file=sys.stderr)
    return 1


if __name__ == "__main__":
    sys.exit(main())
