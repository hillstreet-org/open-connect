"""Prepare a Cloudflare D1 organization import from a restored PostgreSQL database.

Use the normal PGHOST, PGDATABASE, PGPORT, and PGUSER environment variables and a
protected PostgreSQL password file. Point them at the existing restore, or
supply an already extracted JSON snapshot with --snapshot. Identity mappings
must be verified against Clerk before use. The output contains organization
data and belongs in restricted storage. This command does not write to D1.
"""

import argparse
import json
import os
import re
import sqlite3
import subprocess
from pathlib import Path

SCHEMA = Path(__file__).resolve().parents[1] / "cloudflare/d1/organization-access.sql"
TABLES = {
    "organizations": ("id", "name", "slug", "owner_id", "created_at", "updated_at"),
    "organization_members": ("id", "organization_id", "user_id", "role", "created_at", "updated_at"),
    "organization_groups": (
        "id", "organization_id", "name", "description", "created_by", "created_at", "updated_at",
    ),
    "organization_group_members": (
        "organization_id", "group_id", "user_id", "added_by", "created_at",
    ),
    "organization_invitations": (
        "id", "organization_id", "email", "role", "status", "invited_by",
        "invited_user_id", "expires_at", "created_at", "updated_at",
    ),
}
IDENTITY_COLUMNS = {"owner_id", "user_id", "created_by", "added_by", "invited_by", "invited_user_id"}


def read_restored_snapshot():
    items = []
    for table, columns in TABLES.items():
        select = ", ".join(columns)
        items.append(
            f"'{table}', COALESCE((SELECT json_agg(source) "
            f"FROM (SELECT {select} FROM public.{table}) AS source), '[]'::json)"
        )
    query = "SELECT json_build_object(" + ", ".join(items) + ");"
    result = subprocess.run(
        ["psql", "-X", "-qAt", "-w", "-v", "ON_ERROR_STOP=1", "-c", query],
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode:
        raise ValueError("Could not read all five tables from the configured PostgreSQL restore")
    return json.loads(result.stdout)


def read_identity_map(path):
    def pairs_to_map(pairs):
        result = {}
        for key, value in pairs:
            if key in result:
                raise ValueError("Identity map has a duplicate source ID")
            result[key] = value
        return result

    return json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=pairs_to_map)


def make_import(snapshot, identities):
    if not isinstance(snapshot, dict) or set(snapshot) != set(TABLES):
        raise ValueError("Snapshot must contain exactly the five organization tables")
    if not isinstance(snapshot["organizations"], list) or not snapshot["organizations"]:
        raise ValueError("Snapshot must contain at least one organization")
    if not isinstance(identities, dict) or not identities or any(
        not isinstance(value, str) or not re.fullmatch(r"user_[A-Za-z0-9]+", value)
        for value in identities.values()
    ):
        raise ValueError("Identity map must map source IDs to Clerk user IDs")
    if len(set(identities.values())) != len(identities):
        raise ValueError("More than one source ID maps to the same Clerk user")

    statements = []
    counts = {}
    with sqlite3.connect(":memory:") as db:
        db.execute("PRAGMA foreign_keys = ON")
        db.executescript(SCHEMA.read_text(encoding="utf-8"))
        for table, columns in TABLES.items():
            rows = snapshot[table]
            if not isinstance(rows, list):
                raise ValueError(f"{table} must be an array of rows")
            insert = f"INSERT INTO {table} ({', '.join(columns)}) VALUES"
            placeholders = ", ".join("?" for _ in columns)
            for row in rows:
                if not isinstance(row, dict) or set(row) != set(columns):
                    raise ValueError(f"{table} contains a row with unexpected columns")
                values = []
                for column in columns:
                    value = row[column]
                    if value is not None and (not isinstance(value, str) or "\0" in value):
                        raise ValueError(f"{table}.{column} must be text or null")
                    if value is not None and column in IDENTITY_COLUMNS:
                        if value not in identities:
                            raise ValueError(f"{table}.{column} has an unmapped source identity")
                        value = identities[value]
                    values.append(value)
                try:
                    db.execute(f"{insert} ({placeholders})", values)
                except sqlite3.IntegrityError as error:
                    raise ValueError(f"{table} violates the D1 schema: {error}") from error
                quoted = db.execute(
                    "SELECT " + ", ".join("quote(?)" for _ in columns), values,
                ).fetchone()
                statements.append(f"{insert} ({', '.join(quoted)});")
            counts[table] = len(rows)
    return "\n".join(statements) + "\n", counts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--identity-map", required=True, type=Path)
    parser.add_argument("--snapshot", type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()

    try:
        identities = read_identity_map(args.identity_map)
        snapshot = (
            json.loads(args.snapshot.read_text(encoding="utf-8"))
            if args.snapshot else read_restored_snapshot()
        )
        sql, counts = make_import(snapshot, identities)
        fd = os.open(args.output, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8") as output:
            output.write(sql)
    except (OSError, ValueError) as error:
        parser.exit(1, f"Import preparation failed: {error}\n")
    print(json.dumps(counts, sort_keys=True))


if __name__ == "__main__":
    main()
