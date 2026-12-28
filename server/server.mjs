// 이 노트북에서만 열리는 서버. 화면을 보여 주고 학교 자료 API를 대신 부른다.
// 키는 .env에만 있고 화면으로 보내지 않는다. 학번과 성명은 여기서 버리고, 5명 이상 묶은 인원만 내보낸다.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { callUwin } from './uwin.mjs';
const ROOT = fileURLToPath(new URL('../', import.meta.url)), PORT = +(process.env.PORT || 8790), MIN = 5;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' }, OPEN = /^(index\.html|(js|css|data)\/[\w.-]+)$/;
const has = n => !!(process.env.UWIN_URL && process.env[`UWIN_${n}_CODE`] && process.env[`UWIN_${n}_KEY`]), real = path.join(ROOT, 'private/career.json');
const cache = new Map();
const keep = async (k, fn) => { const c = cache.get(k); if (c && Date.now() - c.t < 6e5) return c.v; const v = await fn(); cache.set(k, { t: Date.now(), v }); return v; };

const PROGRAM = ['신청번호', '년도', '학기', '프로그램명', '교육시간', '시작일자', '종료일자', '신청학생수', '승인학생수', '출석학생수'];
export const cleanPrograms = l => l.map(r => Object.fromEntries(PROGRAM.map(k => [k, String(r[k] ?? '').trim()])));
// 개인별 줄을 인원으로만 바꾼다. 5명 미만은 '그 밖'으로 합치고, 그 합도 5명 미만이면 다음으로 적은 칸까지 합친다.
export function summary(l) {
  const by = k => { const t = {}; let rest = 0; for (const r of l) { const v = String(r[k] ?? '').trim(); if (v) t[v] = (t[v] || 0) + 1; else rest++; }
    const o = Object.entries(t).sort((a, b) => b[1] - a[1]); while (o.length && (o.at(-1)[1] < MIN || (rest && rest < MIN))) rest += o.pop()[1]; return { list: o, rest }; };
  return l.length < MIN ? { n: null, small: true } : { n: l.length, 대학: by('대학명'), 학부: by('학부명'), 학년: by('학년'), 상태: by('상태구분') };
}

const api = {
  info: () => ({ career: fs.existsSync(real), programs: has('PARTICIPANT'), attendance: has('ATTENDANCE') }),
  career: () => { if (!fs.existsSync(real)) throw Object.assign(new Error('받은 취업 자료가 없습니다'), { code: 404 }); return JSON.parse(fs.readFileSync(real, 'utf8')); },
  programs: q => { const yy = q.get('yy') || ''; if (!/^20\d\d$/.test(yy)) throw Object.assign(new Error('연도를 네 자리로 적어 주세요'), { code: 400 }); return keep('p' + yy, async () => cleanPrograms(await callUwin('PARTICIPANT', { yy }))); },
  attendance: q => { const no = q.get('no') || ''; if (!/^\d{8}$/.test(no)) throw Object.assign(new Error('신청번호는 숫자 8자리입니다'), { code: 400 }); return keep('a' + no, async () => summary(await callUwin('ATTENDANCE', { sincheongNo: no }))); },
};
export const app = http.createServer(async (q, r) => {
  const send = (c, b, t = 'application/json') => { r.writeHead(c, { 'Content-Type': t + '; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); r.end(b); };
  try {
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(q.headers.host || '') || q.method !== 'GET') return send(403, '{"error":"이 노트북에서만 열 수 있습니다"}');
    const u = new URL(q.url, 'http://localhost'), p = decodeURIComponent(u.pathname).slice(1) || 'index.html';
    if (p.startsWith('api/')) { const f = Object.hasOwn(api, p.slice(4)) && api[p.slice(4)]; return f ? send(200, JSON.stringify(await f(u.searchParams))) : send(404, '{"error":"없는 주소입니다"}'); }
    if (!OPEN.test(p) || !fs.existsSync(path.join(ROOT, p))) return send(404, '없는 화면입니다', 'text/plain');
    send(200, fs.readFileSync(path.join(ROOT, p)), TYPE[path.extname(p)] || 'application/octet-stream');
  } catch (e) { if (!e.code || typeof e.code !== 'number') console.log('오류:', e.message); send(typeof e.code === 'number' ? e.code : 502, JSON.stringify({ error: e.message })); }
});
if (process.argv[1] === fileURLToPath(import.meta.url)) app.listen(PORT, '127.0.0.1', () => console.log(`종이비행기 2: http://localhost:${PORT}  (학교 API: 참가자현황 ${has('PARTICIPANT') ? '연결' : '키 없음'}, 참석자출석 ${has('ATTENDANCE') ? '연결' : '키 없음'})`));
