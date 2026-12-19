# Chat History · YouSee

A DSH plugin that visualizes conversation history in the right sidebar, scoped to
the current workspace. Sessions are numbered `a1..a100, b1..b100, ...` by creation
time, listed with full-text search and sorting, and opened as a foldable timeline
with message times, expand-all, copy/refresh/export and jump-to-session actions.

## Install

Installed as a local bundle (`@local/chat-history-yousee`) into the `desktop`
profile. Open any session, then click the eye icon in the sidebar or on a session
row to open the visualizer tab in the right sidebar.

## Layout

- `index.js` — Host half: two read-only JSON routes over `ctx.sessionQuery`,
  guarded by the Host `connection` admission fence.
  - `GET /api/chat-history-yousee/sessions?cwd=...` — workspace-scoped list with
    folded titles, previews, message counts and a full-text message index.
  - `GET /api/chat-history-yousee/history?sessionId=...` — one session's timeline.
- `client.js` — Client half: right-sidebar list/search panel, timeline detail,
  sidebar row badges, all UI copy through the Client locale service, theme tokens
  only (`--dsw-alias-*`).
- `locale/zh.json`, `locale/en.json` — Plugin Manager display metadata.
- `icon.svg` — original icon.
- `test/projection.test.mjs` — dependency-free smoke test (`node test/projection.test.mjs`).

## Config

Tunables are read from the row's `config` block in the profile patch. Defaults:

```yaml
- insert:
    - id: chat-history-yousee
      name: '@local/chat-history-yousee'
      config:
        titleTimeoutMs: 2500     # per-session title fold timeout
        sessionTimeoutMs: 4000   # per-session log read timeout
        listTimeoutMs: 5000      # session enumeration timeout
        httpTimeoutMs:  12000    # client-side fetch timeout (client default)
        concurrency: 4           # parallel session enrichment
```

Host changes require a DSH restart; Client changes take effect on page refresh.
