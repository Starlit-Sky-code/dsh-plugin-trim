# dsh-plugin-trim

Plugin cost audit and compatibility checkup for DeepSeek Harness (DSH): which plugins are expensive at rest, is the compaction stack coherent, and what did an apply actually save?

It does not compress context and is not a security audit. It answers plugin-level questions: who is eating context, what does closing a plugin save, and is that still true after a host upgrade?

## Install

```bash
npm i dsh-plugin-trim
```

Open **Settings → Plugin checkup** after installing. If it does not appear, reload DSH and confirm the dependency is installed in the current workspace.

## Finding it inside DSH

DSH ships no central plugin store; the official **Discover** tab reads only index sources you add.

- After install, use **Settings → Plugin checkup** directly.
- To see it under **Plugins → Discover**: turn on **Custom plugin indexes** under **Plugins → Experimental plugins**, then add a source in **Discover → Add index source**:

```text
https://raw.githubusercontent.com/Starlit-Sky-code/dsh-plugin-trim/main/marketplace/index.json
```

The community index awesome-dsh-plugin also lists this repository.

## Three steps

1. **Checkup**: four-check verdict (load / compatibility / context / compaction stack), each with evidence one click away.
2. **Apply**: a draft is generated first; pick low-risk items. A click in the Web UI is the confirmation; agent tool calls also require host approval `allowed-once`. A restore point is written before apply.
3. **Settle**: reopen the checkup after a restart to settle the measured delta; a negative result is labelled "worse after optimization" and can be rolled back in one click.

![Plugin checkup console](assets/ui-preview.png)

![Compaction stack audit](assets/ui-compaction.png)

![Two-frame walkthrough: verdict → compaction stack](assets/walkthrough.gif)

## What it measures

- **Context cost**: attributable tokens (character-based estimate, not billing) by plugin and category; unattributed tokens are shown separately instead of being charged to a plugin.
- **Compaction stack**: read-only detection of backends, tool-result pruners, image offload, `/compact`, and threshold owners; duplicate backends, a missing backend, and threshold conflicts are flagged; active backends are protected.
- **Compatibility**: plugin ↔ plugin, plugin ↔ DSH, profiles, workspace; rules and false-positive boundaries are in [docs/compatibility.md](docs/compatibility.md).
- **Capability surface**: static list of shell / file-write / network / MCP / `!!js`; not a security audit.
- **Measured result**: a baseline is recorded before apply and settled after restart; unrelated changes in the same window are marked indicative.
- **Checkup history**: throttled to 10 minutes, capped at 60 records, storing only plugin names and token counts.

## Boundaries and safety

- Read-only scan: no plugin code executed, no network, no patch edits.
- Suggestions only; no automatic disabling. `confirm` is a proposal marker and host approval `allowed-once` is the real grant; protected items never change.
- A snapshot is written before apply and failures roll back; rollback is approval-gated too.
- Data is written only under `$DSH_HOME/experience-optimizer/` (dir `0700`, files `0600`).
- The Web API checks the DSH browser session and same-origin requests; no cross-site CORS.

## Compatibility

- DSH `>=0.2.2-rc.1 <0.3.0`, Node `>=20`.
- License: MIT.

## Development

```bash
pnpm install
pnpm verify
```

- Rules: [docs/compatibility.md](docs/compatibility.md)
- Security: [SECURITY.md](SECURITY.md)
- Self-hosted market index: [marketplace/index.json](marketplace/index.json)
- Issues: <https://github.com/Starlit-Sky-code/dsh-plugin-trim/issues>
