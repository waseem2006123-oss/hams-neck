// From the counts of each day to the numbers on the page. Used by the page and by count/test.mjs.
const DAY = 864e5, at = (d) => Date.parse(d + "T00:00:00Z");
export const plus = (d, n) => new Date(at(d) + n * DAY).toISOString().slice(0, 10);
export const between = (a, b) => Math.round((at(b) - at(a)) / DAY);
export const list = (a, b) => Array.from({ length: Math.max(0, between(a, b) + 1) }, (_, i) => plus(a, i));
// Different devices from day a to day b. A device is counted on its first day in this time: the day when it was last here before a (or never)
export function devices(days, a, b) { let all = 0, fresh = 0, second = 0; list(a, b).forEach((d, i) => { for (const [k, n] of Object.entries(days[d] || {})) { const g = +k.slice(2); if (k.startsWith("b|") && g <= i) second += n; if (!k.startsWith("g|")) continue; if (g === -1) fresh += n; if (g === -1 || g > i) all += n; } }); return { all, fresh, back: all - fresh, again: all - fresh + second }; } // again: those who were here before, and those new in this time who came back on another day
export function sums(days, a, b) {
  const o = { ...devices(days, a, b), opens: 0, kind: {}, sys: {}, land: {}, hour: Array(24).fill(0), installed: 0, offline: 0, level: Array(5).fill(0), secs: 0 }, up = (t, k, n) => (t[k] = (t[k] || 0) + n);
  for (const d of list(a, b)) for (const [k, n] of Object.entries(days[d] || {})) { const f = k.split("|"); if (f[0] === "a") { o.opens += n; up(o.kind, f[1], n); up(o.sys, f[2], n); if (f[3] === "1") o.installed += n; if (f[4] === "1") o.offline += n; } else if (f[0] === "h") o.hour[f[1]] += n; else if (f[0] === "c") up(o.land, f[1], n); else if (f[0] === "l") o.level[f[1]] += n; else if (f[0] === "t") o.secs += n; }
  const told = o.level.reduce((x, y) => x + y, 0); o.minutes = told ? o.secs / told / 60 : null; return o;
}
// Days put together in weeks or months when there is no room for a column a day
export function columns(days, a, b, size) {
  const out = []; if (size === "month") { for (let d = a; d <= b; ) { const e = plus(plus(d.slice(0, 8) + "01", 31).slice(0, 8) + "01", -1), z = e < b ? e : b; out.push([d, z]); d = plus(z, 1); } } else for (let e = b; e >= a; e = plus(e, -size)) out.unshift([plus(e, 1 - size) < a ? a : plus(e, 1 - size), e]);
  return out.map(([x, y]) => ({ a: x, b: y, ...devices(days, x, y), opens: list(x, y).reduce((n, d) => n + Object.entries(days[d] || {}).reduce((m, [k, v]) => m + (k.startsWith("a|") ? v : 0), 0), 0) }));
}
