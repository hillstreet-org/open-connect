import sqlite3
import unittest

from prepare_d1_organization_import import SCHEMA, make_import

STAMP = "2026-12-01T12:00:00Z"
IDENTITIES = {"legacy-owner": "user_owner1", "legacy-member": "user_member1"}


def snapshot():
    dates = {"created_at": STAMP, "updated_at": STAMP}
    return {
        "organizations": [
            {"id": "org1", "name": "Owner's workspace", "slug": "workspace",
             "owner_id": "legacy-owner", **dates},
        ],
        "organization_members": [
            {"id": "member1", "organization_id": "org1", "user_id": "legacy-member",
             "role": "member", **dates},
        ],
        "organization_groups": [
            {"id": "group1", "organization_id": "org1", "name": "Support",
             "description": None, "created_by": "legacy-owner", **dates},
        ],
        "organization_group_members": [
            {"organization_id": "org1", "group_id": "group1", "user_id": "legacy-member",
             "added_by": "legacy-owner", "created_at": STAMP},
        ],
        "organization_invitations": [],
    }


class OrganizationImportTests(unittest.TestCase):
    def test_generated_sql_preserves_rows_and_uses_clerk_ids(self):
        sql, counts = make_import(snapshot(), IDENTITIES)
        self.assertEqual(counts["organization_group_members"], 1)
        with sqlite3.connect(":memory:") as db:
            db.execute("PRAGMA foreign_keys = ON")
            db.executescript(SCHEMA.read_text(encoding="utf-8"))
            db.executescript(sql)
            self.assertEqual(
                db.execute("SELECT name, owner_id FROM organizations").fetchone(),
                ("Owner's workspace", "user_owner1"),
            )
            self.assertEqual(
                db.execute("SELECT user_id FROM organization_group_members").fetchone(),
                ("user_member1",),
            )

    def test_missing_mapping_fails_before_generating_output(self):
        with self.assertRaisesRegex(ValueError, "unmapped source identity"):
            make_import(snapshot(), {"legacy-owner": "user_owner1"})

    def test_orphaned_group_membership_fails_validation(self):
        source = snapshot()
        source["organization_group_members"][0]["group_id"] = "missing"
        with self.assertRaisesRegex(ValueError, "organization_group_members violates"):
            make_import(source, IDENTITIES)

    def test_duplicate_identity_mapping_fails(self):
        with self.assertRaisesRegex(ValueError, "same Clerk user"):
            make_import(snapshot(), {"legacy-owner": "user_owner1", "legacy-member": "user_owner1"})


if __name__ == "__main__":
    unittest.main()
