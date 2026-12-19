/**
 * Chat History · YouSee — Host half.
 *
 * Two same-origin JSON routes over `ctx.sessionQuery`, both cold (they never
 * activate a Session):
 *   GET /api/chat-history-yousee/sessions?cwd=... -> workspace-scoped session list
 *   GET /api/chat-history-yousee/history?sessionId=... -> one session's timeline
 *
 * `sessionQuery` and `webServer` are optional so a profile without them leaves
 * this plugin inactive instead of throwing. Requests pass the Host connection
 * admission fence, matching the shipped plugin convention. Tunables arrive via
 * the row's `config` block (see README) with zero schema dependency.
 */

/** Plugin identity used by the Loader and Plugin Manager. */
export const name = 'chat-history-yousee';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';

export const inject = ['sessionQuery', 'webServer', 'connection'];

const ROUTE = '/api/chat-history-yousee';

const DEFAULTS = {
  titleTimeoutMs: 2500,
  sessionTimeoutMs: 4000,
  listTimeoutMs: 5000,
  httpTimeoutMs: 12000,
  concurrency: 4,
};

function settings(config) {
  const src = config || {};
  const out = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS)) {
    const value = src[key];
    if (typeof value === 'number' && value > 0) out[key] = value;
  }
  return out;
}

function blockText(block) {
  if (!block) return '';
  return block.type === 'text' && typeof block.text === 'string' ? block.text : '';
}

function contentText(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content.map(blockText).filter(Boolean).join('\n');
}

/** First-party message text only; tool/structure events are skipped. */
function messageText(event) {
  if (event.type === 'user/message') return contentText(event.data?.content);
  if (event.type === 'assistant/message') return contentText(event.data?.message?.content);
  return '';
}

function shortId(id) {
  const raw = String(id ?? '');
  const core = raw.startsWith('session-') ? raw.slice('session-'.length) : raw;
  return core.slice(0, 8) || raw.slice(0, 8);
}

function titleText(value) {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && typeof value.title === 'string') return value.title;
  return '';
}

function sendJson(res, status, payload) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function flatten(text, max = 80) {
  const flat = String(text || '').replace(/\s+/g, ' ').trim();
  return flat.length > max ? flat.slice(0, max) + '…' : flat;
}

async function withTimeout(promise, ms) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), ms); }),
    ]);
  } finally { clearTimeout(timer); }
}

function projectSession(record) {
  const header = record.header || {};
  const id = header.id;
  if (!id) return null;
  return {
    sessionId: id,
    shortId: shortId(id),
    title: '', preview: '', messageCount: 0,
    createdAt: header.createdAt, cwd: header.cwd,
    live: !!record.live, persisted: !!record.persisted,
    messages: [],
  };
}

async function enrichItem(sessionQuery, item, cfg) {
  try { item.title = titleText(await withTimeout(sessionQuery.readTitle(item.sessionId), cfg.titleTimeoutMs)); } catch { /* best effort */ }
  try {
    const snap = await withTimeout(sessionQuery.readSession(item.sessionId), cfg.sessionTimeoutMs);
    let first = true;
    for (const event of snap.events || []) {
      const text = messageText(event);
      if (!text.trim()) continue;
      item.messageCount++;
      item.messages.push({ seq: event.seq, role: event.type === 'user/message' ? 'user' : 'assistant', text });
      if (first) { item.preview = flatten(text); first = false; }
    }
  } catch { /* leave count/preview at zero rather than failing the request */ }
  return item;
}

async function listSessions(sessionQuery, cfg, cwdFilter) {
  const records = await withTimeout(sessionQuery.listSessions(), cfg.listTimeoutMs);
  let items = (records || []).map(projectSession).filter(Boolean);
  if (cwdFilter) items = items.filter((s) => s.cwd === cwdFilter);
  for (let i = 0; i < items.length; i += cfg.concurrency) {
    const batch = items.slice(i, i + cfg.concurrency);
    await Promise.all(batch.map((item) => enrichItem(sessionQuery, item, cfg)));
  }
  return items;
}

function segmentsOf(snapshot) {
  const segments = [];
  for (const event of snapshot.events || []) {
    const text = messageText(event);
    if (!text.trim()) continue;
    segments.push({
      seq: event.seq,
      role: event.type === 'user/message' ? 'user' : 'assistant',
      type: event.type, time: event.time, text,
    });
  }
  return segments;
}

async function readHistory(sessionQuery, sessionId, cfg) {
  const snapshot = await withTimeout(sessionQuery.readSession(sessionId), cfg.sessionTimeoutMs);
  let title = '';
  try { title = titleText(await withTimeout(sessionQuery.readTitle(sessionId), cfg.titleTimeoutMs)); } catch { /* best effort */ }
  return { ok: true, sessionId, shortId: shortId(sessionId), title, segments: segmentsOf(snapshot) };
}

function markdownOf(title, label, segments) {
  const lines = [`# ${title || 'Untitled'}`, '', `> ID: ${label}`, ''];
  for (const seg of segments || []) {
    const role = seg.role === 'user' ? 'User' : 'Assistant';
    const time = seg.time ? ` (${new Date(seg.time).toLocaleString()})` : '';
    lines.push(`## ${role} #${seg.seq}${time}`, '', seg.text || '', '');
  }
  return lines.join('\n');
}

function safeFileName(name) {
  // Keep Unicode letters (incl. CJK) and digits; replace only path/separator chars.
  return String(name || 'session')
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
    .replace(/\s+/g, ' ')
    .slice(0, 120);
}

/** Resolve the user's Downloads directory with a stable fallback. */
function downloadDir() {
  const candidates = [
    path.join(os.homedir(), 'Downloads'),
    path.join(os.homedir(), '下载'),
  ];
  return candidates[0];
}

/** Timestamp suffix so repeated exports never silently overwrite each other. */
function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

/** Follow the Host connection admission fence; tolerate older requestRejection. */
function rejectionFor(req, connection) {
  try {
    const admit = connection && connection.admit;
    if (typeof admit === 'function') {
      const decision = admit.call(connection, req);
      return decision && typeof decision === 'object' ? decision.rejection : undefined;
    }
    const reject = connection && connection.requestRejection;
    if (typeof reject === 'function') return reject.call(connection, req);
  } catch { return 503; }
  return undefined;
}

export function apply(ctx, config) {
  const sessionQuery = ctx.sessionQuery;
  const server = ctx.webServer;
  const connection = ctx.connection;
  const cfg = settings(config);

  const handler = async (req, res) => {
    const rejection = rejectionFor(req, connection);
    if (rejection !== undefined) {
      res.writeHead(rejection, { 'content-type': 'text/plain; charset=utf-8' });
      res.end(rejection === 401 ? 'unauthorized' : rejection === 503 ? 'admission unavailable' : 'forbidden');
      return;
    }
    let url;
    try { url = new URL(req.url || '', 'http://localhost'); }
    catch { sendJson(res, 400, { ok: false, error: 'bad request' }); return; }

    const pathname = url.pathname.replace(/\/+$/, '');
    try {
      if (pathname.endsWith('/sessions')) {
        const cwd = url.searchParams.get('cwd') || undefined;
        sendJson(res, 200, { ok: true, sessions: await listSessions(sessionQuery, cfg, cwd) });
        return;
      }
      if (pathname.endsWith('/history')) {
        const sessionId = url.searchParams.get('sessionId');
        if (!sessionId) { sendJson(res, 400, { ok: false, error: 'missing sessionId' }); return; }
        sendJson(res, 200, await readHistory(sessionQuery, sessionId, cfg));
        return;
      }
      if (pathname.endsWith('/export') || pathname.endsWith('/export/save')) {
        const sessionId = url.searchParams.get('sessionId');
        if (!sessionId) { sendJson(res, 400, { ok: false, error: 'missing sessionId' }); return; }
        const snapshot = await withTimeout(sessionQuery.readSession(sessionId), cfg.sessionTimeoutMs);
        let title = '';
        try { title = titleText(await withTimeout(sessionQuery.readTitle(sessionId), cfg.titleTimeoutMs)); } catch { /* best effort */ }
        const md = markdownOf(title, shortId(sessionId), segmentsOf(snapshot));
        const baseName = safeFileName(`${shortId(sessionId)}-${title || 'session'}`);

        if (pathname.endsWith('/export/save')) {
          // Save directly to the user's Downloads from the Host. This bypasses the
          // Electron webview's browser-download interception entirely. A timestamp
          // suffix keeps repeated exports from silently overwriting one another.
          const filename = `${baseName}-${stamp()}.md`;
          const dir = downloadDir();
          await fs.mkdir(dir, { recursive: true });
          const target = path.join(dir, filename);
          await fs.writeFile(target, md, 'utf8');
          sendJson(res, 200, { ok: true, path: target, filename, bytes: Buffer.byteLength(md, 'utf8') });
          return;
        }
        const filename = baseName + '.md';
        res.writeHead(200, {
          'content-type': 'text/markdown; charset=utf-8',
          'content-disposition': `attachment; filename="${safeFileName(filename)}"`,
          'content-length': Buffer.byteLength(md, 'utf8'),
        });
        res.end(md);
        return;
      }
      sendJson(res, 404, { ok: false, error: 'not found' });
    } catch (error) {
      sendJson(res, 200, { ok: false, error: error instanceof Error ? error.message : String(error) });
    }
  };

  ctx.effect(() => server.register({ kind: 'prefix', path: ROUTE, handler }), 'chat-history-yousee: routes');
}
