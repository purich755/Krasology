import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true });
const ctx = await b.newContext({ viewport: { width: 412, height: 823 }, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'v8.execute'] });
await p.goto('http://localhost:8741/', { waitUntil: 'load' });
await p.waitForTimeout(2000);
const buf = await b.stopTracing();
const ev = JSON.parse(buf.toString()).traceEvents;
const tasks = ev.filter((e) => e.name === 'RunTask' && e.dur > 30000).sort((a, b) => b.dur - a.dur).slice(0, 3);
for (const t of tasks) {
  console.log('TASK', (t.dur / 1000).toFixed(0), 'ms tid', t.tid);
  const kids = ev.filter((e) => e.tid === t.tid && e.ts >= t.ts && e.ts + (e.dur || 0) <= t.ts + t.dur && e.dur > 500 && e.name !== "RunTask" && e.name !== "FunctionCall");
  const agg = {};
  for (const k of kids) { const key = k.name + (k.args?.data?.url ? ' ' + k.args.data.url.split('/').pop().slice(0,40) : '') + (k.args?.beginData?.stackTrace?.[0] ? ' @' + k.args.beginData.stackTrace[0].functionName + ':' + k.args.beginData.stackTrace[0].url.split('/').pop() : ''); agg[key] = (agg[key] || 0) + k.dur; }
  Object.entries(agg).sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([k, v]) => console.log('  ', (v / 1000).toFixed(1).padStart(7), k));
}
await b.close();
