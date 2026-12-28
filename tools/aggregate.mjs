// 개인별 기록(raw/)을 전공 × 직무 × 취업처 통계로 묶어 화면용 파일을 만든다. 개인별 기록과 번호는 화면 파일에 넣지 않는다.
//   node tools/aggregate.mjs         연습용 가상 자료 → data/career.json (GitHub에 올라가는 파일)
//   node tools/aggregate.mjs real    받은 실제 자료   → private/career.json (올리지 않음. server로 켤 때만 보임)
import fs from 'node:fs';
import { readCsv } from './csv.mjs';
const real = process.argv[2] === 'real', dir = new URL(real ? '../raw/real/' : '../raw/virtual/', import.meta.url), MIN = 5, NONE = new Set(['', '기타·미정']);
const die = m => { console.error('멈춤: ' + m); process.exit(1); };
const read = (n, need) => { const f = new URL(n + '.csv', dir); if (!fs.existsSync(f)) die(`${n}.csv가 없습니다`); const { head, rows } = readCsv(f); const miss = need.filter(c => !head.includes(c)); if (miss.length) die(`${n}.csv에 ${miss.join(', ')} 칸이 필요합니다`); return rows.map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()]))); };

// 많은 순. 5명 미만은 숨기고, 숨긴 인원의 합이 5명 미만이면 전체에서 빼서 알 수 있으므로 다음으로 적은 칸도 숨긴다.
export function parts(list, k) {
  const t = {}; let rest = 0; for (const p of list) if (!NONE.has(String(p[k] ?? ''))) t[p[k]] = (t[p[k]] || 0) + 1; else rest++;
  const l = Object.entries(t).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); let hid = 0;
  while (l.length && (l.at(-1)[1] < MIN || (hid || rest) && hid + rest < MIN)) hid += l.pop()[1];
  return hid ? [l, hid] : [l];
}
const people = new Map(read('graduates', ['가상번호', '전공']).filter(r => r.가상번호 && r.전공).map(r => [r.가상번호, { m: r.전공, year: r.졸업연도, has: new Map() }]));
const cos = new Map();
for (const r of read('jobs', ['가상번호', '직무', '취업처'])) { const p = people.get(r.가상번호); if (!p) continue; Object.assign(p, { job: r.직무, co: r.취업처, field: r.업종, type: r.기업유형, region: r.지역 }); if (r.취업처 && !cos.has(r.취업처)) cos.set(r.취업처, [r.업종 || '', r.기업유형 || '', r.지역 || '']); }
const info = new Map(), okTerm = r => /^[1-4]$/.test(r.학년) && /^[12]$/.test(r.학기) ? r.학년 + '-' + r.학기 : '';
for (const [n, col, k, kind] of [['courses', '과목명', 'c', '이수구분'], ['activities', '프로그램명', 'a', '종류'], ['certs', '자격증명', 'k', '종류']])
  for (const r of read(n, ['가상번호', col])) { const p = people.get(r.가상번호); if (!p || !r[col]) continue; const id = k + ':' + r[col]; p.has.set(id, okTerm(r)); if (!info.has(id)) info.set(id, { name: r[col], k, kind: r[kind] || '' }); }

const all = [...people.values()], majors = parts(all, 'm')[0].map(x => x[0]);
const group = (l, skip = []) => ({ n: l.length, ...Object.fromEntries(['job', 'co', 'field', 'type', 'region', 'year'].filter(k => !skip.includes(k)).map(k => [k, parts(l, k)])) });
const split = (l, k) => { const o = {}; for (const [v] of parts(l, k)[0]) o[v] = l.filter(p => p[k] === v); return o; };
const out = { src: real ? '받은 자료' : '연습용 가상 자료', virtual: !real, made: new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), min: MIN, total: all.length, majors, companies: Object.fromEntries(cos), stats: {} };
for (const m of ['전체', ...majors]) {
  const l = m === '전체' ? all : all.filter(p => p.m === m), byJob = split(l, 'job'), byCo = split(l, 'co');
  const s = { ...group(l), jobs: Object.fromEntries(Object.entries(byJob).map(([j, x]) => [j, group(x, ['job'])])), cos: Object.fromEntries(Object.entries(byCo).map(([c, x]) => [c, { n: x.length, job: parts(x, 'job'), year: parts(x, 'year') }])) };
  if (m === '전체') s.major = parts(l, 'm');
  else { // 따라가기용 이수 비율(백분율). 5명 미만이 한 항목은 0으로 둔다.
    const cnt = {}, term = {}; for (const p of l) for (const [id, t] of p.has) { cnt[id] = (cnt[id] || 0) + 1; if (t) (term[id] ??= {})[t] = (term[id][t] || 0) + 1; }
    const ids = Object.keys(cnt).filter(id => cnt[id] >= Math.max(MIN, l.length * .01)), top = id => Object.entries(term[id] || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || '4-2';
    s.items = ids.map(id => ({ id, ...info.get(id), t: top(id) })).sort((a, b) => a.t < b.t ? -1 : a.t > b.t ? 1 : cnt[b.id] - cnt[a.id]);
    const rates = x => s.items.map(i => { let c = 0; for (const p of x) if (p.has.has(i.id)) c++; return c >= MIN ? Math.round(c / x.length * 100) : 0; });
    s.base = rates(l);
    for (const [j, x] of Object.entries(byJob)) { s.jobs[j].r = rates(x); s.jobs[j].cr = Object.fromEntries(Object.entries(split(x, 'co')).filter(([, y]) => y.length >= 10).map(([c, y]) => [c, rates(y)])); }
  }
  out.stats[m] = s;
}
const text = JSON.stringify(out); if (/\b(V\d{5}|S[0-9a-f]{12})\b/.test(text)) die('개인별 번호가 섞였습니다');
const file = new URL(real ? '../private/career.json' : '../data/career.json', import.meta.url); fs.mkdirSync(new URL('./', file), { recursive: true }); fs.writeFileSync(file, text);
console.log(`${out.src}: ${out.total}명, 전공 ${majors.length}, 취업처 ${cos.size}, ${(text.length / 1024).toFixed(0)}KB`);
for (const m of majors) console.log(m, out.stats[m].n, out.stats[m].job[0].map(x => x.join(' ')).join(', '));
