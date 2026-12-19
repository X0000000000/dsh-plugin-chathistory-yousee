/**
 * Lightweight, dependency-free checks for the Host half.
 * Run: node test/projection.test.mjs
 *
 * We import the real module and drive `apply()` with stub contexts so the
 * routes can be exercised without a live Cordis runtime, browser, or auth.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const mod = await import('../index.js');

// ---- exported surface -------------------------------------------------------
assert.equal(typeof mod.apply, 'function', 'Host exports apply()');
assert.equal(mod.name, 'chat-history-yousee', 'Host declares plugin identity');
assert.ok(Array.isArray(mod.inject), 'Host declares inject');
for (const dep of ['sessionQuery', 'webServer', 'connection']) {
  assert.ok(mod.inject.includes(dep), `Host injects ${dep}`);
}

const sampleSnapshot = {
  events: [
    { seq: 9, type: 'user/message', time: 1797502963232, data: { content: [{ type: 'text', text: '你好' }] } },
    { seq: 10, type: 'assistant/message', time: 1797502964000, data: { message: { content: [{ type: 'text', text: '世界' }] } } },
    { seq: 11, type: 'tool/call', data: {} },
  ],
};

function makeCtx({ admission = () => undefined, events = sampleSnapshot.events } = {}) {
  const ctx = {
    sessionQuery: {
      listSessions: async () => [],
      readSession: async () => ({ events }),
      readTitle: async () => ({ title: '中文标题' }),
    },
    webServer: {},
    connection: { admit: admission },
    effect: (fn) => fn(),
  };
  let handler = null;
  ctx.webServer.register = (spec) => { handler = spec; return () => {}; };
  ctx.getHandler = () => handler;
  return ctx;
}

function fakeRes() {
  return {
    status: null, headers: null, body: '',
    writeHead(s, h) { this.status = s; this.headers = h || this.headers; },
    end(b) { this.body += typeof b === 'string' ? b : String(b); },
  };
}

// ---- route registration -----------------------------------------------------
{
  const ctx = makeCtx();
  mod.apply(ctx, { sessionTimeoutMs: 1234, concurrency: 9 });
  const spec = ctx.getHandler();
  assert.ok(spec, 'Host registers a route');
  assert.equal(spec.path, '/api/chat-history-yousee', 'route path is stable');
  assert.equal(spec.kind, 'prefix', 'route is a prefix route');
}

// ---- admission fence --------------------------------------------------------
{
  let readCalls = 0;
  const ctx = makeCtx({ admission: () => ({ rejection: 401 }) });
  ctx.sessionQuery.listSessions = () => { readCalls++; return []; };
  mod.apply(ctx, {});
  const res = fakeRes();
  await ctx.getHandler().handler({ url: '/api/chat-history-yousee/sessions' }, res);
  assert.equal(res.status, 401, 'denied request returns 401');
  assert.equal(readCalls, 0, 'denied request never touches sessionQuery');
}

// ---- /export/save: writes a timestamped Markdown into Downloads -------------
{
  const ctx = makeCtx();
  mod.apply(ctx, {});
  const res = fakeRes();
  await ctx.getHandler().handler(
    { url: '/api/chat-history-yousee/export/save?sessionId=session-afaa5c00' },
    res,
  );
  assert.equal(res.status, 200, 'export/save returns 200');
  const payload = JSON.parse(res.body);
  assert.equal(payload.ok, true, 'export/save payload ok');
  assert.match(payload.filename, /^afaa5c00-中文标题-\d{8}-\d{6}\.md$/, 'filename has short id, CJK title and timestamp');
  assert.ok(payload.bytes > 0, 'export reports a positive byte count');
  assert.equal(payload.path, path.join(os.homedir(), 'Downloads', payload.filename), 'path points into Downloads');

  const fileText = await fs.readFile(payload.path, 'utf8');
  assert.ok(fileText.startsWith('# 中文标题'), 'exported Markdown starts with the title');
  assert.ok(fileText.includes('## User #9'), 'exported Markdown has the user segment');
  assert.ok(fileText.includes('## Assistant #10'), 'exported Markdown has the assistant segment');
  assert.ok(!fileText.includes('## User #11'), 'tool events are excluded from export');
  assert.ok(fileText.includes('你好') && fileText.includes('世界'), 'message bodies are present');
  await fs.unlink(payload.path); // cleanup the test artifact

  // ---- /export: attachment download path ----------------------------------
  const attRes = fakeRes();
  await ctx.getHandler().handler(
    { url: '/api/chat-history-yousee/export?sessionId=session-afaa5c00' },
    attRes,
  );
  assert.equal(attRes.status, 200, 'attachment route returns 200');
  assert.ok(attRes.headers['content-disposition']?.startsWith('attachment;'), 'attachment route sets Content-Disposition');
  assert.ok(attRes.body.includes('# 中文标题'), 'attachment body contains Markdown');
}

console.log('projection.test.mjs: ok');
