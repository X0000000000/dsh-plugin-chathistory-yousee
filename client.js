window.__ModuleLoader__.load({
  id: '@local/chat-history-yousee',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useCallback, useRef } = React;

    const PANEL_ID = 'chat-history-yousee';
    const TAB_ID = '@local/chat-history-yousee/tab';
    const TAB_KIND = 'chatHistoryYousee';
    const NS = 'chat-history-yousee';

    const API = (() => {
      try { return new URL('api/chat-history-yousee', document.baseURI).pathname; }
      catch { return '/api/chat-history-yousee'; }
    })();

    const CSS = `
.chy-root,.chy-panel,.chy-detail{font-family:inherit;font-size:var(--dsh-content-font-size,14px);color:var(--dsw-alias-label-primary);display:flex;flex-direction:column;height:100%;min-height:0;box-sizing:border-box}
.chy-head{flex:none;padding:16px 20px 12px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.chy-kicker{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);margin:0 0 4px}
.chy-title{margin:0;font-size:16px;font-weight:600;line-height:1.4;overflow-wrap:anywhere}
.chy-id{margin:8px 0 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:var(--dsw-alias-label-secondary);display:flex;align-items:center;gap:8px}
.chy-id b{color:var(--dsw-alias-brand-primary);font-weight:700;font-size:13px;padding:2px 8px;border:1px solid var(--dsw-alias-brand-primary);border-radius:6px}
.chy-fullid{margin:4px 0 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;color:var(--dsw-alias-label-secondary);word-break:break-all;opacity:.8}
.chy-body{flex:1;min-height:0;overflow:auto;padding:12px 20px 24px;scrollbar-gutter:stable}
.chy-note{margin:0;padding:16px 0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.6}
.chy-note.is-bad{color:var(--dsw-alias-state-error-primary,var(--dsw-alias-label-primary))}
/* search */
.chy-searchwrap{flex:none;padding:14px 20px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.chy-search{width:100%;box-sizing:border-box;font:inherit;font-size:13px;padding:9px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);outline:none}
.chy-search:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 3px var(--dsw-alias-interactive-bg-hover)}
.chy-search::placeholder{color:var(--dsw-alias-label-secondary)}
.chy-count{margin:8px 2px 0;font-size:11px;color:var(--dsw-alias-label-secondary)}
.chy-tools{display:flex;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}
.chy-sort{font:inherit;font-size:12px;padding:5px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
.chy-btn{appearance:none;font:inherit;font-size:12px;cursor:pointer;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);border-radius:7px;padding:5px 10px}
.chy-btn:hover{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}
.chy-btn:disabled{opacity:.55;cursor:default}
.chy-highlight{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);border-radius:3px;padding:0 1px}
.chy-export-msg{flex:none;padding:6px 18px;font-size:11px;color:var(--dsw-alias-brand-primary);border-bottom:1px solid var(--dsw-alias-border-l1)}
/* two-pane list + detail */
.chy-split{flex:1;min-height:0;display:grid;grid-template-columns:minmax(260px,360px) minmax(0,1fr)}
.chy-list{min-height:0;overflow:auto;border-right:1px solid var(--dsw-alias-border-l1);scrollbar-gutter:stable}
.chy-item{display:block;width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer;border:0;border-bottom:1px solid var(--dsw-alias-border-l1);background:transparent;padding:11px 14px;line-height:1.45}
.chy-item:hover{background:var(--dsw-alias-interactive-bg-hover)}
.chy-item.is-active{background:var(--dsw-alias-interactive-bg-hover);box-shadow:inset 3px 0 0 var(--dsw-alias-brand-primary)}
.chy-item-top{display:flex;align-items:center;gap:8px;min-width:0}
.chy-badge{flex:none;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;font-weight:700;color:var(--dsw-alias-brand-primary);border:1px solid var(--dsw-alias-brand-primary);border-radius:5px;padding:1px 6px}
.chy-item-title{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}
.chy-open{flex:none;appearance:none;border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);border-radius:6px;cursor:pointer;font-size:14px;line-height:1;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center}
.chy-open:hover{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-interactive-bg-hover)}
.chy-item-meta{margin:4px 0 0;font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chy-item-preview{margin:3px 0 0;font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.chy-empty{padding:24px 16px;color:var(--dsw-alias-label-secondary);font-size:13px;text-align:center}
.chy-detail{min-width:0}
.chy-detail-head{padding:14px 18px;border-bottom:1px solid var(--dsw-alias-border-l1);display:flex;align-items:center;gap:10px;flex:none}
.chy-back{appearance:none;font:inherit;font-size:12px;cursor:pointer;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);border-radius:7px;padding:5px 10px}
.chy-back:hover{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}
.chy-detail-title{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}
/* timeline */
.chy-timeline{list-style:none;margin:0;padding:0 0 0 14px;border-left:2px solid var(--dsw-alias-border-l1)}
.chy-seg{position:relative;margin:0 0 12px}
.chy-seg::before{content:"";position:absolute;left:-21px;top:14px;width:10px;height:10px;border-radius:50%;background:var(--dsw-alias-border-l2,var(--dsw-alias-border-l1));border:2px solid var(--dsw-alias-bg-base)}
.chy-seg.user::before{background:var(--dsw-alias-brand-primary)}
.chy-card{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}
.chy-card summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:9px 11px;font-size:12.5px;user-select:none}
.chy-card summary::-webkit-details-marker{display:none}
.chy-card summary:hover{background:var(--dsw-alias-interactive-bg-hover)}
.chy-role{font-weight:600;flex:none;border-radius:99px;padding:1px 8px;font-size:11px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.chy-seg.user .chy-role{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}
.chy-seq{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:var(--dsw-alias-label-secondary);flex:none}
.chy-preview{flex:1;min-width:0;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chy-caret{flex:none;color:var(--dsw-alias-label-secondary);font-size:10px;transition:transform .12s ease}
.chy-card[open] .chy-caret{transform:rotate(90deg)}
.chy-text{margin:0;padding:10px 12px 13px;border-top:1px solid var(--dsw-alias-border-l1);font-size:13px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--dsw-alias-label-primary)}
/* row leading cell */
.chy-row-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;vertical-align:middle}
.chy-row-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-brand-primary)}
.chy-row-btn svg{width:13px;height:13px;display:block}
.chy-row-cell{position:relative;width:16px;height:16px;display:inline-flex;align-items:center;justify-content:center}
.chy-num{position:absolute;left:0;bottom:-2px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:8px;line-height:1;color:var(--dsw-alias-brand-primary);white-space:nowrap;pointer-events:none}
.chy-hover-num{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.chy-hover-num b{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--dsw-alias-brand-primary);font-weight:600}
@media(max-width:640px){.chy-split{grid-template-columns:1fr}.chy-list{border-right:0;border-bottom:1px solid var(--dsw-alias-border-l1);max-height:40%}}
`;

    const iconEye = h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' },
      h('path', { d: 'M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z' }),
      h('circle', { cx: 12, cy: 12, r: 3 }),
    );

    async function fetchJson(url, signal, timeoutMs = 12000) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const relay = () => controller.abort();
      if (signal) { if (signal.aborted) relay(); else signal.addEventListener('abort', relay, { once: true }); }
      try {
        const response = await fetch(url, { signal: controller.signal, redirect: 'error' });
        const text = await response.text();
        let payload;
        try { payload = text ? JSON.parse(text) : {}; }
        catch { payload = { ok: false, error: 'bad response' }; }
        if (!response.ok && payload.ok !== false) throw new Error(payload.error || `HTTP ${response.status}`);
        return payload;
      } finally {
        clearTimeout(timer);
        if (signal) signal.removeEventListener('abort', relay);
      }
    }

    async function loadHistory(sessionId, signal) {
      let data = await fetchJson(`${API}/history?sessionId=${encodeURIComponent(sessionId)}`, signal);
      // Client store ids and Host log ids can differ by the `session-` prefix;
      // retry with the alternate form before concluding the session is empty.
      if (data && data.ok === false && /session not found/i.test(String(data.error || ''))) {
        const alt = String(sessionId).startsWith('session-')
          ? String(sessionId).slice(8)
          : 'session-' + sessionId;
        const retry = await fetchJson(`${API}/history?sessionId=${encodeURIComponent(alt)}`, signal);
        if (retry && retry.ok) return retry;
      }
      return data;
    }

    /** IDs of sessions belonging to the current workspace.
     *  Current session = the one retained by the main view; its workspace is the
     *  one whose `sessionIds` contains it. Returns null when it cannot be resolved
     *  (caller then falls back to all sessions). */
    function currentWorkspaceInfo(ctx) {
      const sessionsSvc = ctx.get && ctx.get('sessions');
      const workspacesSvc = ctx.get && ctx.get('workspaces');
      if (!sessionsSvc || !sessionsSvc.list || typeof sessionsSvc.list.getSnapshot !== 'function') return null;
      if (!workspacesSvc || !workspacesSvc.list || typeof workspacesSvc.list.getSnapshot !== 'function') return null;
      const sessionSnap = sessionsSvc.list.getSnapshot();
      const rows = Object.values((sessionSnap && sessionSnap.byId) || {});
      const main = rows.find((r) => ((r.retainedBy && r.retainedBy.mainView) ?? 0) > 0);
      const currentId = main && main.id;
      if (!currentId) return null;
      const wsSnap = workspacesSvc.list.getSnapshot();
      const wsItems = (wsSnap && wsSnap.items) || [];
      const owner = wsItems.find((w) => Array.isArray(w.sessionIds) && w.sessionIds.includes(currentId));
      if (!owner) return null;
      return { ids: new Set(owner.sessionIds), cwd: owner.path || main.cwd || '' };
    }

    // Short-lived full-text index cache. Avoids re-reading every log on each
    // sort/search refresh, while still expiring so new messages become searchable.
    const messageIndexCache = new Map(); // sessionId -> { at, messages }
    const INDEX_TTL = 5000;
    function cachedMessages(sessionId) {
      const hit = messageIndexCache.get(sessionId);
      return hit && (Date.now() - hit.at) < INDEX_TTL ? hit.messages : null;
    }
    function putMessages(sessionId, messages) {
      messageIndexCache.set(sessionId, { at: Date.now(), messages });
    }

    /** Prefer the Host's enriched list route; fall back to the live Client session
     *  store. Always restricted to the current workspace's sessions. */
    async function loadSessions(ctx, signal) {
      const info = currentWorkspaceInfo(ctx);
      const scope = info && info.ids;
      const keep = (items) => scope ? items.filter((s) => scope.has(s.sessionId)) : items;
      try {
        const cwdParam = info && info.cwd ? `?cwd=${encodeURIComponent(info.cwd)}` : '';
        const payload = await fetchJson(`${API}/sessions${cwdParam}`, signal);
        if (payload && payload.ok && Array.isArray(payload.sessions)) {
          const items = keep(payload.sessions);
          // Host that has not been restarted omits `messages`; fill the full-text
          // index on demand so search still covers every message body.
          if (items.some((s) => !Array.isArray(s.messages))) {
            await Promise.all(items.map(async (s) => {
              if (Array.isArray(s.messages)) return;
              const cached = cachedMessages(s.sessionId);
              if (cached) { s.messages = cached; return; }
              let messages = [];
              try {
                const det = await loadHistory(s.sessionId, signal);
                messages = det && det.ok ? (det.segments || []).map((x) => ({ seq: x.seq, role: x.role, text: x.text })) : [];
              } catch { messages = []; }
              s.messages = messages;
              putMessages(s.sessionId, messages);
            }));
          }
          return items;
        }
      } catch { /* fall through */ }
      const sessionsSvc = ctx.get && ctx.get('sessions');
      if (sessionsSvc && sessionsSvc.list && typeof sessionsSvc.list.getSnapshot === 'function') {
        const snap = sessionsSvc.list.getSnapshot();
        const ids = (snap && snap.ids) || Object.keys((snap && snap.byId) || {});
        return keep(ids.map((id) => {
          const row = (snap.byId && snap.byId[id]) || {};
          return {
            sessionId: id,
            shortId: shortId(id),
            title: row.displayTitle || '',
            preview: '',
            messageCount: 0,
            createdAt: row.updatedAt,
            cwd: row.cwd,
            approximate: true,
          };
        }));
      }
      throw new Error('sessions unavailable');
    }

    function preview(text) {
      const flat = String(text || '').replace(/\s+/g, ' ').trim();
      return flat.length > 60 ? flat.slice(0, 60) + '…' : flat;
    }

    function titleText(value) {
      if (typeof value === 'string') return value;
      if (value && typeof value === 'object' && typeof value.title === 'string') return value.title;
      return '';
    }

    function shortId(id) {
      const raw = String(id || '');
      const core = raw.startsWith('session-') ? raw.slice(8) : raw;
      return (core || raw).slice(0, 8);
    }

    // Stable, human-friendly labels: a1..a100, b1..b100, ... z1..z100, then aa1..
    // Assigned by creation time (oldest first) so a session's label never changes.
    const labelMap = new Map();
    const labelListeners = new Set();

    function letterCode(n) {
      let s = '';
      do { s = String.fromCharCode(97 + (n % 26)) + s; n = Math.floor(n / 26) - 1; } while (n >= 0);
      return s;
    }

    function assignLabels(sessions) {
      labelMap.clear();
      const ordered = (sessions || []).slice().sort((a, b) => {
        const ac = a.createdAt || 0, bc = b.createdAt || 0;
        if (ac !== bc) return ac - bc;
        return String(a.sessionId).localeCompare(String(b.sessionId));
      });
      ordered.forEach((s, i) => {
        labelMap.set(s.sessionId, letterCode(Math.floor(i / 100)) + ((i % 100) + 1));
      });
      labelListeners.forEach((fn) => { try { fn(); } catch { /* ignore */ } });
    }

    function labelOf(id) {
      return (id && labelMap.get(id)) || '—';
    }

    function useLabel(id) {
      const [, force] = useState(0);
      useEffect(() => {
        const listener = () => force((x) => x + 1);
        labelListeners.add(listener);
        return () => { labelListeners.delete(listener); };
      }, []);
      return labelOf(id);
    }

    function timeLabel(ts) {
      if (!ts) return '';
      try { return new Date(ts).toLocaleString(); } catch { return ''; }
    }

    /** Render text with the search query highlighted (safe, React nodes). */
    function highlight(text, query) {
      const value = String(text || '');
      const q = (query || '').trim();
      if (!q) return value;
      const out = [];
      const lower = value.toLowerCase();
      const needle = q.toLowerCase();
      let i = 0, from = 0, k = 0;
      while ((i = lower.indexOf(needle, from)) !== -1) {
        if (i > from) out.push(value.slice(from, i));
        out.push(h('mark', { className: 'chy-highlight', key: k++ }, value.slice(i, i + needle.length)));
        from = i + needle.length;
      }
      if (from < value.length) out.push(value.slice(from));
      return out.length ? out : value;
    }

    /** Folded transcript of one session — shared by the panel detail and the right sidebar tab. */
    function Timeline({ segments, t, query, emptyNode }) {
      const [expandAll, setExpandAll] = useState(false);
      const listRef = useRef(null);
      useEffect(() => {
        const root = listRef.current;
        if (!root) return;
        root.querySelectorAll('details.chy-card').forEach((d) => { d.open = expandAll; });
      }, [expandAll, segments]);
      if (!segments || !segments.length) {
        return emptyNode || h('p', { className: 'chy-note' }, t ? t('tab.empty') : '该会话还没有消息。');
      }
      return h('div', null,
        h('div', { className: 'chy-tools' },
          h('button', { className: 'chy-btn', onClick: () => setExpandAll((v) => !v) },
            expandAll ? (t ? t('collapseAll') : '全部折叠') : (t ? t('expandAll') : '全部展开')),
        ),
        h('ol', { className: 'chy-timeline', ref: listRef }, segments.map((seg) => {
          const isUser = seg.role === 'user';
          return h('li', { key: seg.seq, className: 'chy-seg ' + (isUser ? 'user' : 'assistant') },
            h('details', { className: 'chy-card' },
              h('summary', null,
                h('span', { className: 'chy-role' }, isUser ? (t ? t('role.user') : '用户') : (t ? t('role.assistant') : '助手')),
                h('span', { className: 'chy-seq' }, '#' + seg.seq),
                seg.time ? h('span', { className: 'chy-seq' }, timeLabel(seg.time)) : null,
                h('span', { className: 'chy-preview' }, preview(seg.text)),
                h('span', { className: 'chy-caret' }, '▶'),
              ),
              h('pre', { className: 'chy-text' }, highlight(seg.text, query)),
            ),
          );
        })),
      );
    }

    /** Ask the Host to write the Markdown straight into the user's Downloads.
     *  A fetch carries the page's auth context and avoids the Electron webview's
     *  browser-download interception that blocks both blob: and <a download>. */
    async function exportMarkdown(sessionId) {
      const url = `${API}/export/save?sessionId=${encodeURIComponent(sessionId)}`;
      const response = await fetch(url, { redirect: 'error' });
      const text = await response.text();
      let payload;
      try { payload = text ? JSON.parse(text) : {}; } catch { payload = {}; }
      if (!response.ok || !payload.ok) throw new Error(payload.error || `HTTP ${response.status}`);
      return payload;
    }

    function DetailView({ sessionId, t, onBack, uiWorkspace, query }) {
      const label = useLabel(sessionId);
      const [version, setVersion] = useState(0);
      const [exportMsg, setExportMsg] = useState('');
      const [exporting, setExporting] = useState(false);
      const [copied, setCopied] = useState(false);
      const [state, setState] = useState({ loading: true, data: null, error: '' });
      const load = useCallback((signal) => {
        setState({ loading: true, data: null, error: '' });
        loadHistory(sessionId, signal).then((data) => {
          if (signal.aborted) return;
          if (!data || !data.ok) setState({ loading: false, data: null, error: (data && data.error) || (t ? t('tab.error') : '读取失败') });
          else setState({ loading: false, data, error: '' });
        }).catch((error) => { if (!signal.aborted) setState({ loading: false, data: null, error: String(error) }); });
      }, [sessionId, t]);
      useEffect(() => {
        const controller = new AbortController();
        load(controller.signal);
        return () => controller.abort();
      }, [load, version]);

      // Transient action feedback clears itself so stale messages never linger.
      useEffect(() => {
        if (!exportMsg) return undefined;
        const timer = setTimeout(() => setExportMsg(''), 5000);
        return () => clearTimeout(timer);
      }, [exportMsg]);
      useEffect(() => {
        if (!copied) return undefined;
        const timer = setTimeout(() => setCopied(false), 1600);
        return () => clearTimeout(timer);
      }, [copied]);

      const data = state.data;
      const shownTitle = data ? titleText(data.title) : '';
      const fullId = (data && data.sessionId) || sessionId;
      let body;
      if (state.loading) body = h('p', { className: 'chy-note' }, t ? t('tab.loading') : '加载中…');
      else if (state.error) body = h('p', { className: 'chy-note is-bad' }, state.error);
      else {
        const emptyNode = h('div', { className: 'chy-note' },
          h('p', null, t ? t('empty.hint') : '这是一个新会话，还没有对话记录。'),
          h('button', { className: 'chy-btn', style: { marginTop: 10 }, onClick: () => {
            try { uiWorkspace && uiWorkspace.openSession(sessionId); } catch (e) { /* ignore */ }
          } }, (t ? t('empty.go') : '去该会话开始对话') + ' ↗'),
        );
        body = h(Timeline, { segments: data && data.segments, t, query, emptyNode });
      }

      return h('div', { className: 'chy-detail' },
        h('div', { className: 'chy-detail-head' },
          onBack ? h('button', { className: 'chy-back', onClick: onBack }, '← ' + (t ? t('back') : '返回列表')) : null,
          h('span', { className: 'chy-detail-title' }, shownTitle || (t ? t('tab.untitled') : '未命名会话')),
          h('span', { className: 'chy-badge' }, label),
          h('button', { className: 'chy-btn', title: t ? t('openSession') : '跳转到该会话', 'aria-label': t ? t('openSession') : '跳转到该会话', onClick: () => {
            try { uiWorkspace && uiWorkspace.openSession(sessionId); } catch (e) { console.error('[chat-history-yousee] open session failed', e); }
          } }, '↗'),
          h('button', { className: 'chy-btn', title: t ? t('copyId') : '复制会话ID', 'aria-label': t ? t('copyId') : '复制会话ID', onClick: () => {
            try {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(fullId).then(() => setCopied(true)).catch(() => setCopied(false));
              } else { setCopied(false); }
            } catch (e) { setCopied(false); }
          } }, copied ? '✓' : '⧉'),
          h('button', { className: 'chy-btn', title: t ? t('refresh') : '刷新', 'aria-label': t ? t('refresh') : '刷新', onClick: () => setVersion((v) => v + 1) }, '↻'),
          h('button', {
            className: 'chy-btn', disabled: exporting,
            title: t ? t('exportMd') : '导出 Markdown', 'aria-label': t ? t('exportMd') : '导出 Markdown',
            onClick: () => {
              if (exporting) return;
              setExporting(true);
              setExportMsg(t ? t('exporting') : '导出中…');
              exportMarkdown(sessionId)
                .then((r) => setExportMsg((t ? t('exported') : '已保存到 ') + (r.filename || '')))
                .catch((e) => setExportMsg((t ? t('exportFailed') : '导出失败: ') + String(e.message || e)))
                .finally(() => setExporting(false));
            },
          }, exporting ? '…' : '⤓'),
        ),
        exportMsg ? h('div', { className: 'chy-export-msg' }, exportMsg) : null,
        h('div', { className: 'chy-body' }, body),
      );
    }

    /** The searchable session-list panel (hosted in the right sidebar). */
    function ChatHistoryPanel({ ctx, t, initialSelected, uiWorkspace }) {
      const [sessions, setSessions] = useState([]);
      const [query, setQuery] = useState('');
      const [sort, setSort] = useState('time');
      const [selected, setSelected] = useState(initialSelected || null);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState('');
      const [version, setVersion] = useState(0);

      const refresh = useCallback(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        loadSessions(ctx, controller.signal).then((items) => {
          if (controller.signal.aborted) return;
          assignLabels(items);
          setSessions(items);
          setLoading(false);
        }).catch((e) => { if (!controller.signal.aborted) { setError(String(e)); setLoading(false); } });
        return controller;
      }, [ctx]);

      useEffect(() => {
        const controller = refresh();
        return () => controller.abort();
      }, [refresh, version]);

      // Auto-refresh on store changes, debounced so a burst of session/status
      // updates causes a single reload instead of one per event.
      const autoTimer = useRef(null);
      useEffect(() => {
        const unsubs = [];
        const schedule = () => {
          if (autoTimer.current) clearTimeout(autoTimer.current);
          autoTimer.current = setTimeout(() => setVersion((v) => v + 1), 800);
        };
        for (const name of ['sessions', 'workspaces']) {
          const svc = ctx.get && ctx.get(name);
          if (svc && svc.list && typeof svc.list.subscribe === 'function') {
            unsubs.push(svc.list.subscribe(schedule));
          }
        }
        return () => {
          if (autoTimer.current) clearTimeout(autoTimer.current);
          unsubs.forEach((u) => { try { u(); } catch { /* ignore */ } });
        };
      }, [ctx]);

      if (selected) {
        return h(DetailView, { sessionId: selected, t, query, uiWorkspace, onBack: () => setSelected(null) });
      }

      const q = query.trim().toLowerCase();
      const matches = (s) => {
        if (!q) return true;
        const fields = [s.title, labelOf(s.sessionId), s.shortId, s.sessionId, s.preview, s.cwd];
        if (fields.some((v) => String(v || '').toLowerCase().includes(q))) return true;
        return Array.isArray(s.messages) && s.messages.some((m) => String(m.text || '').toLowerCase().includes(q));
      };
      const filtered = sessions.filter(matches).slice().sort((a, b) => {
        if (sort === 'label') return labelOf(a.sessionId).localeCompare(labelOf(b.sessionId), undefined, { numeric: true });
        if (sort === 'title') return String(a.title || '').localeCompare(String(b.title || ''));
        return (b.createdAt || 0) - (a.createdAt || 0); // newest first
      });

      let listBody;
      if (loading) listBody = h('p', { className: 'chy-note' }, t ? t('tab.loading') : '加载中…');
      else if (error) listBody = h('p', { className: 'chy-note is-bad' }, error);
      else if (!filtered.length) listBody = h('p', { className: 'chy-empty' }, t ? t('list.empty') : '没有匹配的会话。');
      else listBody = h('div', null, filtered.map((s) =>
        h('button', {
          key: s.sessionId,
          type: 'button',
          className: 'chy-item',
          title: s.sessionId,
          onClick: () => setSelected(s.sessionId),
        },
          h('div', { className: 'chy-item-top' },
            h('span', { className: 'chy-badge' }, labelOf(s.sessionId)),
            h('span', { className: 'chy-item-title' }, highlight(s.title || (t ? t('tab.untitled') : '未命名会话'), query)),
            h('button', {
              type: 'button',
              className: 'chy-open',
              title: t ? t('openSession') : '跳转到该会话',
              'aria-label': t ? t('openSession') : '跳转到该会话',
              onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (uiWorkspace && s.sessionId) {
                  try { uiWorkspace.openSession(s.sessionId); }
                  catch (err) { console.error('[chat-history-yousee] open session failed', err); }
                }
              },
              onMouseDown: (e) => e.stopPropagation(),
            }, '↗'),
          ),
          h('p', { className: 'chy-item-meta' },
            (s.approximate ? '' : (s.messageCount != null ? (s.messageCount + ' 条 · ') : '')) + timeLabel(s.createdAt),
          ),
          s.preview ? h('p', { className: 'chy-item-preview' }, highlight(s.preview, query)) : null,
        ),
      ));

      return h('div', { className: 'chy-panel' },
        h('div', { className: 'chy-head' },
          h('p', { className: 'chy-kicker' }, t ? t('panel.kicker') : '全部会话'),
          h('h3', { className: 'chy-title' }, t ? t('panel.title') : '对话历史'),
        ),
        h('div', { className: 'chy-searchwrap' },
          h('input', {
            className: 'chy-search',
            type: 'search',
            value: query,
            placeholder: t ? t('search.placeholder') : '搜索编号、标题或全文…',
            onChange: (e) => setQuery(e.target.value),
          }),
          h('div', { className: 'chy-tools' },
            h('select', {
              className: 'chy-sort',
              value: sort,
              onChange: (e) => setSort(e.target.value),
              'aria-label': t ? t('sort.label') : '排序',
            },
              h('option', { value: 'time' }, t ? t('sort.time') : '按时间'),
              h('option', { value: 'label' }, t ? t('sort.labelOpt') : '按编号'),
              h('option', { value: 'title' }, t ? t('sort.title') : '按标题'),
            ),
            h('button', { className: 'chy-btn', onClick: () => setVersion((v) => v + 1) }, (t ? t('refresh') : '刷新') + ' ↻'),
            query ? h('button', { className: 'chy-btn', onClick: () => setQuery('') }, (t ? t('clear') : '清除') + ' ×') : null,
          ),
          h('p', { className: 'chy-count' }, (t ? t('list.count') : '共') + ' ' + filtered.length + ' / ' + sessions.length),
        ),
        h('div', { className: 'chy-split' },
          h('div', { className: 'chy-list' }, listBody),
          h('div', { className: 'chy-detail' },
            h('div', { className: 'chy-body' },
              h('p', { className: 'chy-note' }, t ? t('list.hint') : '从左侧选择一个会话，查看它的对话时间线。'),
            ),
          ),
        ),
      );
    }

    function PanelIcon(props) {
      const { onOpen, t } = props;
      return h('button', {
        type: 'button',
        className: 'chy-row-btn',
        title: t ? t('panel') : '对话历史',
        'aria-label': t ? t('panel') : '对话历史',
        onClick: (e) => { e.preventDefault(); if (onOpen) onOpen(); },
      }, iconEye);
    }

    /** Right-sidebar tab: the searchable session LIST, optionally focused on a session. */
    function TabBody(props) {
      const { useTabInfo, ctx, t, uiWorkspace } = props;
      const { tab } = useTabInfo();
      const params = tab.navigation && tab.navigation.params;
      const sessionId = params && typeof params.sessionId === 'string' ? params.sessionId : '';
      return h(ChatHistoryPanel, { ctx, t, initialSelected: sessionId, uiWorkspace });
    }

    function TabTitle(props) {
      const { t } = props;
      return h('span', null, t ? t('tab.title') : '对话历史可视化');
    }

    function RowButton(props) {
      const { sessionId, sidebarRight, t } = props;
      const label = useLabel(sessionId);
      const onClick = useCallback((event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!sessionId) return;
        try { sidebarRight.openTab(TAB_KIND, { params: { sessionId } }); }
        catch (error) { console.error('[chat-history-yousee] open tab failed', error); }
      }, [sessionId, sidebarRight]);
      return h('span', { className: 'chy-row-cell' },
        h('button', {
          type: 'button', className: 'chy-row-btn',
          title: sessionId ? `${(t ? t('row.open') : '查看对话历史')} · ${sessionId}` : (t ? t('row.open') : '查看对话历史'),
          'aria-label': t ? t('row.open') : '查看对话历史',
          onClick, onMouseDown: (e) => e.stopPropagation(),
        }, iconEye),
        label !== '—' ? h('span', { className: 'chy-num' }, label) : null,
      );
    }

    function RowNumberHover(props) {
      const { sessionId, t } = props;
      const label = useLabel(sessionId);
      if (!sessionId || label === '—') return null;
      return h('span', { className: 'chy-hover-num' }, (t ? t('row.num') : '编号') + ':', h('b', null, label));
    }

    const dict = {
      zh: {
        'row.open': '查看对话历史', 'row.num': '编号',
        'panel': '对话历史', 'panel.kicker': '当前工作区 · 可搜索',
        'panel.title': '对话历史可视化',
        'search.placeholder': '搜索编号、标题或全文…',
        'list.count': '共', 'list.empty': '没有匹配的会话。',
        'list.hint': '单击会话查看时间线，点击 ↗ 跳转到该会话。',
        'openSession': '跳转到该会话', 'copyId': '复制会话ID', 'refresh': '刷新',
        'exportMd': '导出 Markdown', 'exporting': '导出中…', 'exported': '已保存到下载目录: ', 'exportFailed': '导出失败: ',
        'expandAll': '全部展开', 'collapseAll': '全部折叠',
        'clear': '清除', 'sort.label': '排序',
        'sort.time': '按时间', 'sort.labelOpt': '按编号', 'sort.title': '按标题',
        'back': '返回列表',
        'tab.title': '对话历史可视化', 'tab.kicker': '会话历史 · 时间线',
        'tab.id': '会话编号', 'tab.untitled': '未命名会话', 'tab.loading': '加载中…',
        'tab.empty': '该会话还没有消息。', 'tab.error': '读取会话历史失败。', 'tab.noSession': '未指定会话。',
        'empty.hint': '这是一个新会话，还没有对话记录。', 'empty.go': '去该会话开始对话',
        'role.user': '用户', 'role.assistant': '助手',
      },
      en: {
        'row.open': 'View conversation history', 'row.num': 'ID',
        'panel': 'Chat History', 'panel.kicker': 'Current workspace · searchable',
        'panel.title': 'Chat History Visualizer',
        'search.placeholder': 'Search ID, title, or full text…',
        'list.count': 'Showing', 'list.empty': 'No matching sessions.',
        'list.hint': 'Click a session to view its timeline, or ↗ to jump to it.',
        'openSession': 'Jump to this session', 'copyId': 'Copy session ID', 'refresh': 'Refresh',
        'exportMd': 'Export Markdown', 'exporting': 'Exporting…', 'exported': 'Saved to Downloads: ', 'exportFailed': 'Export failed: ',
        'expandAll': 'Expand all', 'collapseAll': 'Collapse all',
        'clear': 'Clear', 'sort.label': 'Sort',
        'sort.time': 'By time', 'sort.labelOpt': 'By label', 'sort.title': 'By title',
        'back': 'Back to list',
        'tab.title': 'Chat History Visualizer', 'tab.kicker': 'Conversation history · timeline',
        'tab.id': 'Session ID', 'tab.untitled': 'Untitled session', 'tab.loading': 'Loading…',
        'tab.empty': 'This session has no messages yet.', 'tab.error': 'Failed to read conversation history.', 'tab.noSession': 'No session specified.',
        'empty.hint': 'This is a new session with no conversation yet.', 'empty.go': 'Go start the conversation',
        'role.user': 'User', 'role.assistant': 'Assistant',
      },
    };

    return {
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'sessions', 'workspaces', 'uiWorkspace'],
      apply(ctx) {
        const { slots, locale, sidebarRight, sidebarRightTabs } = ctx;
        const t = locale.bind(NS);

        ctx.effect(() => {
          const el = document.createElement('style');
          el.setAttribute('data-chy', '1');
          el.textContent = CSS;
          document.head.appendChild(el);
          return () => el.remove();
        }, 'chat-history-yousee: styles');

        ctx.effect(() => locale.register(NS, dict), 'chat-history-yousee: dictionary');

        // Assign ordered labels up front from the live session store so the
        // sidebar row badges show a number even before the panel is opened.
        ctx.effect(() => {
          const svc = ctx.get('sessions');
          if (!svc || !svc.list || typeof svc.list.getSnapshot !== 'function') return;
          const applyFromStore = () => {
            const scope = currentWorkspaceInfo(ctx);
            const snap = svc.list.getSnapshot();
            let ids = (snap && snap.ids) || Object.keys((snap && snap.byId) || {});
            if (scope && scope.ids) ids = ids.filter((id) => scope.ids.has(id));
            if (ids.length) assignLabels(ids.map((id) => ({ sessionId: id })));
          };
          applyFromStore();
          return typeof svc.list.subscribe === 'function' ? svc.list.subscribe(applyFromStore) : undefined;
        }, 'chat-history-yousee: label seeding');

        // Sidebar icon opens the searchable session LIST in the right sidebar.
        ctx.effect(() => slots.inject('sidebar.panellist', () => slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 12, locale: NS,
          label: () => t('panel'),
          inject: () => ({
            onOpen: () => { try { sidebarRight.openTab(TAB_KIND, {}); } catch (e) { console.error('[chat-history-yousee] open list failed', e); } },
          }),
        }, PanelIcon)), 'chat-history-yousee: panel icon');

        ctx.effect(
          () => sidebarRightTabs.register({ id: TAB_ID, kind: TAB_KIND, priority: 'extension', title: () => t('tab.title') }),
          'chat-history-yousee: tab type',
        );

        ctx.effect(() => slots.inject('sidebar.session.row.leading', () => slots.register({
          name: 'sidebar.session.row.leading', id: 'chat-history-yousee', order: 15, locale: NS,
          inject: () => ({ sidebarRight }),
        }, RowButton)), 'chat-history-yousee: row button');

        ctx.effect(() => slots.inject('sidebar.session.row.hover', () => slots.register({
          name: 'sidebar.session.row.hover', id: 'chat-history-yousee-num', order: 4, locale: NS,
        }, RowNumberHover)), 'chat-history-yousee: row number');

        ctx.effect(() => slots.inject('sidebar.right.pane.tab', () => slots.register({
          name: 'sidebar.right.pane.tab', key: TAB_ID, locale: NS,
          inject: () => ({ ctx, uiWorkspace: ctx.get('uiWorkspace') }),
        }, TabBody)), 'chat-history-yousee: tab body');

        ctx.effect(() => slots.inject('sidebar.right.pane.tab.title', () => slots.register({
          name: 'sidebar.right.pane.tab.title', key: TAB_ID, locale: NS,
        }, TabTitle)), 'chat-history-yousee: tab title');
      },
    };
  },
});
