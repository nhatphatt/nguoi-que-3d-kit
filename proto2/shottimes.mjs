import fs from 'node:fs';
const tl = JSON.parse(fs.readFileSync('out/ep14/timeline.json'));
const SW = tl.sents.map((s) => tl.words.filter((w) => w.s === s.i));
const Wq = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06, We = (s) => SW[s][SW[s].length - 1].end, S0 = (s) => Wq(s) - 0.1;
const ESC = [We(5) + 0.1, We(5) + 0.75, We(5) + 1.35, We(5) + 1.95];
const src = fs.readFileSync('ep14_shots.js', 'utf8'); const T = [...src.matchAll(/^cut\((.*?), '(\w+)', '(\w+)'/gm)].map((m) => [eval(m[1]), m[3], m[1]]);
T.forEach(([t, s, e], i) => { const d = (T[i + 1]?.[0] ?? tl.duration) - t; console.log(i, t.toFixed(2), d.toFixed(2), s, e); });
fs.writeFileSync('out/ep14/mid.txt', T.map(([t], i) => { const d = (T[i + 1]?.[0] ?? tl.duration) - t; return (t + d * 0.72).toFixed(2); }).join(' '));
