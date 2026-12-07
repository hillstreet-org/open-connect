import contextlib
import io
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import macos_b2_upload as backup


class UploadPilotTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve() / "reviewed"
        self.root.mkdir()
        self.options = [
            str(self.root), "--kind", "desktop", "--workspace", "workspace",
            "--project", "project", "--source-id", "mac-desktop",
        ]

    def test_inventory_excludes_credentials_sessions_and_links(self):
        (self.root / "project notes.pdf").write_bytes(b"sample")
        (self.root / ".env").write_text("fixture")
        (self.root / "provider-credentials.json").write_text("fixture")
        (self.root / "agent.sqlite3-wal").write_text("fixture")
        (self.root / "id_ed25519").write_text("fixture")
        (self.root / "bad\nname.txt").write_text("fixture")
        private = self.root / ".codex"
        private.mkdir()
        (private / "notes.md").write_text("fixture")
        target = self.root.parent / "outside.txt"
        target.write_text("outside the approved root")
        (self.root / "link.txt").symlink_to(target)
        (self.root / "hardlink.txt").hardlink_to(target)
        self.assertEqual(backup.inventory(self.root, "desktop"), (["project notes.pdf"], 6))

    def test_linked_root_is_rejected(self):
        link = self.root.parent / "linked-root"
        link.symlink_to(self.root, target_is_directory=True)
        with self.assertRaises(ValueError):
            backup.validate_root(link)

    def test_agent_exports_accept_curated_text_and_markdown(self):
        (self.root / "handoff.md").write_text("handoff")
        (self.root / "screenshot.png").write_bytes(b"image")
        self.assertEqual(backup.inventory(self.root, "agent-export"), (["handoff.md"], 7))

    def test_default_plan_has_no_process_or_transfer(self):
        (self.root / "file.txt").write_text("text")
        stdout = io.StringIO()
        with patch.object(backup.subprocess, "run") as run, contextlib.redirect_stdout(stdout):
            self.assertEqual(backup.main(self.options), 0)
        run.assert_not_called()
        self.assertEqual(json.loads(stdout.getvalue())["prefix"], "archive/workspace/project/mac-desktop")

    def test_apply_refuses_scope_over_byte_limit_before_starting_rclone(self):
        (self.root / "file.txt").write_text("text")
        arguments = self.options + [
            "--upload", "--max-bytes", "1", "--destination", "b2:demo-bucket",
            "--region", "us-west-004", "--rclone-config", str(self.root.parent / "rclone.conf"),
        ]
        with (
            patch.object(backup.subprocess, "run") as run,
            contextlib.redirect_stdout(io.StringIO()),
            contextlib.redirect_stderr(io.StringIO()),
        ):
            self.assertEqual(backup.main(arguments), 1)
        run.assert_not_called()

    def test_config_file_must_be_owner_only(self):
        config = self.root.parent / "rclone.conf"
        config.write_text("# test only")
        config.chmod(0o644)
        with self.assertRaises(ValueError):
            backup.validate_rclone_config(config)
        config.chmod(0o600)
        self.assertEqual(backup.validate_rclone_config(config), config)

    def test_upload_only_targets_backblaze_with_exact_approved_file_list(self):
        remotes = subprocess.CompletedProcess(
            args=[], returncode=0, stdout=b'[{"name":"b2","type":"s3"}]',
        )
        with patch.object(backup.subprocess, "run", side_effect=[remotes, None]) as run:
            backup.upload(
                self.root, ["file with spaces.txt"], "b2:demo-bucket",
                "knowledge-inbox/workspace/project/agent", "us-west-004",
                self.root.parent / "rclone.conf", 1024,
            )
        (command,), kwargs = run.call_args
        copy = command.index("copy")
        self.assertEqual(command[copy + 1], str(self.root))
        self.assertEqual(command[copy + 2], "b2:demo-bucket/knowledge-inbox/workspace/project/agent")
        self.assertIn("https://s3.us-west-004.backblazeb2.com", command)
        self.assertIn("--s3-no-check-bucket", command)
        self.assertNotIn("sync", command)
        self.assertNotIn("move", command)
        self.assertEqual(kwargs["input"], b"file with spaces.txt\n")


if __name__ == "__main__":
    unittest.main()
