# Backblaze B2 uploads and agent knowledge

The macOS uploader copies approved files to a private Backblaze B2 bucket. Open Connect remains responsible for project identity, approvals and discovery. Open Box supplies authenticated object reads for approved B2 knowledge artifacts. The Mac and agent runtimes access cloud files on demand. The upload process reads original files in place. Keep cloud content available through on-demand reads.

## Sources and destinations

| Source | B2 object prefix | Access |
| --- | --- | --- |
| Reviewed macOS Desktop or project folder | `archive/<workspace>/<project>/<source-id>/` | Source-specific upload role and separate recovery role |
| Approved Markdown and text agent exports | `knowledge-inbox/<workspace>/<project>/<source-id>/` | Source-specific upload or submission role and a cloud reviewer |
| Published knowledge artifacts | `knowledge/<workspace>/<project>/objects/sha256/<digest>` | Project-scoped Open Box read role and a separate publishing role |

Select one reviewed directory per source and give each writer a unique source ID within its project. A configured source root is an explicit data boundary. Keep restricted client systems, private payroll, browser profiles, session databases, and credentials outside these roots. Files can contain sensitive information even when their paths look ordinary. Review export contents before allowing a folder into the publishing flow.

The Mac uploader accepts all ordinary file types for the archive and text or Markdown for agent handoffs. It skips hidden paths, common credential and session files, symlinks and other special files. Larger approved artifacts can be linked from a reviewed knowledge record. A reviewed knowledge record is required before agents can retrieve backup material.

## Account and pilot

1. Confirm B2 API access is active. Confirm bucket privacy and review the actual region, storage usage, existing versions and billing caps. Include all writers and already stored versions in the account budget. Backblaze includes the first 10 GB of storage. The pilot defaults to 32 MiB per source. Apply a separate cap to account-wide usage. [Backblaze pricing](https://www.backblaze.com/cloud-storage/pricing) · [Data caps and alerts](https://www.backblaze.com/docs/cloud-storage-data-caps-and-alerts)
2. Revoke any exposed key from the Backblaze account. Provision separate bucket- and prefix-restricted keys for upload, recovery and cloud publication. Grant only the S3 checks, reads or writes each role needs. Exclude deletion and bucket or key administration from those roles. Store the Mac key in an owner-only rclone configuration, optionally encrypted with a passphrase retrieved from Keychain. Store cloud credentials in the runtime secret store. [B2 application keys](https://www.backblaze.com/docs/cloud-storage-application-keys)
3. Run the pilot with one small, reviewed folder and compare its file count and bytes with the existing local inventory. The default command is offline.

   ```sh
   python3 scripts/macos_b2_upload.py "$APPROVED_SOURCE" \
     --kind desktop --workspace "$WORKSPACE" --project "$PROJECT" --source-id "$SOURCE_ID"
   ```

4. Confirm the B2 account budget permits the pilot. Supply the actual region and configured S3 remote with `--upload --destination "$B2_REMOTE_AND_BUCKET" --region "$B2_REGION" --rclone-config "$RCLONE_CONFIG_PATH"`. The pilot uses `rclone copy` and compares checksums for existing objects. Preserve prior B2 object versions and leave upload-triggered B2 notifications disabled until their usage and cost are reviewed. [Rclone copy](https://rclone.org/commands/rclone_copy/) · [Backblaze event notification costs](https://www.backblaze.com/docs/cloud-storage-data-caps-and-alerts)
5. Restore the pilot file to a separate temporary directory using the recovery identity and compare its SHA-256 with the source. Confirm the uploader cannot read the curated knowledge prefix, reach another project, or delete backups. Ensure the project reader cannot open the Desktop archive or submission prefixes.
6. After the pilot restore passes, supervise one native watcher per approved source with macOS launchd. The watcher uses recursive FSEvents, coalesces bursts and scans every minute to catch changes after wake, reconnect or missed events. It runs one pilot process at a time. Keep the verified rclone binary on the job's PATH and stop the job if privacy, scope, restore or cost readiness changes.

   ```sh
   swiftc scripts/watch_macos_b2_upload.swift -o watch-macos-b2-upload
   ./watch-macos-b2-upload scripts/macos_b2_upload.py "$APPROVED_SOURCE" \
     --kind desktop --workspace "$WORKSPACE" --project "$PROJECT" --source-id "$SOURCE_ID"
   ```

   This command watches in offline plan mode. Add the upload options from step 4 after approval. Use absolute program and source paths in the LaunchAgent.

The source path list is passed to rclone in memory. The uploader reports metadata only. Mark a backup healthy after a successful copy and a representative recovery check. Local edits and deletions preserve the remote backup versions.

## Publish and retrieve agent knowledge

The project owner grants readers and publishers through existing Open Connect access controls. A provider hook or completed task submits only an explicitly selected handoff, decision, runbook, or approved artifact with its project identity and source revision. Cloud-hosted agents submit through their authorized cloud integration. Agents running on the Mac can write reviewed exports to their selected folder and use the same uploader with `--kind agent-export`.

The publisher verifies classification, provenance, project ownership and approval before publishing. Store a SHA-256-addressed object within the project and use the existing knowledge record ID and revision in Open Connect to deduplicate repeated submissions. Keep the object reference, hash, review status and provenance in the index. Use the existing expected-revision and conflict-handling requirements for concurrent edits. Acknowledge an event only after the object and record are readable. Replay transient failures using the same publication identity. Keep approvals and errors in the control-plane audit.

When an agent requests knowledge, resolve its project scope in Open Connect first. Use Open Box's authorized file reads for the approved object. Use a short-lived link only where that permission and expiry have been verified. Give agents scoped gateway access. Keep B2 bucket credentials with the backends. Use an isolated, temporary directory for an operator-initiated restore. [Open Box MCP authorization](https://github.com/hillstreet-org/open-box/blob/main/docs/platform/CHATGPT_MCP.md)

| Client | Candidate transport and rollout gate |
| --- | --- |
| ChatGPT | Use the existing Open Connect app if the authorized connection and project retrieval pass. Verify app availability for the current plan. [OpenAI app setup](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) |
| Codex | Connect the approved remote MCP endpoint per client or workspace. Retain repository instructions in Git. [Codex MCP configuration](https://developers.openai.com/learn/docs-mcp) |
| OpenCode | Configure the remote server for the intended project, then test OAuth or the approved credential transport. [OpenCode MCP](https://opencode.ai/docs/mcp-servers) |
| Qoder | Configure the IDE or CLI remote MCP connection and test the project scope. [Qoder MCP](https://docs.qoder.com/user-guide/chat/model-context-protocol) |
| Hermes Agent | Configure the remote MCP on the Hermes runtime and test the project-scoped reader plus an approved handoff submission. [Hermes MCP](https://hermes-agent.nousresearch.com/docs/reference/mcp-config-reference) |
| OpenClaw | Configure the authenticated remote MCP under the agent's tool policy. Submit approved summaries via a reviewed export or tool. [OpenClaw MCP](https://docs.openclaw.ai/tools/mcp) |
| Devin | Use the account's custom HTTP MCP capability if available. Test it in the appropriate Devin project or workspace. [Devin MCP](https://docs.devin.ai/work-with-devin/mcp) |
| Teamily | Verify an approved export or task artifact handoff and authenticated retrieval with the connected account. Native custom MCP support is unverified. |

Enroll each client after an allowed read for its project and a denied read for a different project. Record successful publication and on-demand retrieval separately. Validate cloud retrieval with the Mac offline. Monitor upload delay, backlog, conflicts, last verified restore and total stored bytes before expanding the approved inputs.
