// 학교 비교과 자료를 공개 화면용 파일(data/programs.json)로 묶는다. 키가 있는 노트북에서: npm run programs [연도...]
// 학번과 성명은 받는 즉시 버린다. 파일에는 프로그램별 인원과 5명 이상인 학부별 인원만 남긴다.
// 학교 API는 짧은 시간에 여러 번 부르면 429로 막는다. 한 번에 하나씩, 간격을 두고 부른다. 멈췄다 다시 돌리면 이어서 받는다.
import fs from 'node:fs';
import { callUwin } from '../server/uwin.mjs';
import { summary } from '../server/server.mjs';
const OUT = new URL('../data/programs.json', import.meta.url), TMP = new URL('../private/programs-part.json', import.meta.url);
const wait = ms => new Promise(r => setTimeout(r, ms)), years = process.argv.slice(2).length ? process.argv.slice(2) : ['2025', '2026'];
export const title = s => String(s ?? '').replace(/01\d[-. ]?\d{3,4}[-. ]?\d{4}|[\w.+-]+@[\w-]+\.[\w.]+/g, '').replace(/\s+/g, ' ').trim();
export function row(r, sum) {
  const [, kind = '', name] = title(r.프로그램명).match(/^(\S+ - \S+) (.+)$/) || [, '', title(r.프로그램명)];
  return { no: String(r.신청번호).trim(), term: String(r.학기).trim(), kind, name, from: String(r.시작일자).trim(), to: String(r.종료일자).trim(), n: +r.출석학생수 || 0, unit: sum && !sum.small ? Object.fromEntries(sum.학부.list) : {} };
}
async function call(name, body) { for (let i = 0; ; i++) try { return await callUwin(name, body); } catch (e) { if (i >= 5 || !/429|30초|연결하지/.test(e.message)) throw e; await wait(8000 * (i + 1)); } }
async function main() {
  fs.mkdirSync(new URL('../private/', import.meta.url), { recursive: true });
  const part = fs.existsSync(TMP) ? JSON.parse(fs.readFileSync(TMP, 'utf8')) : {}, out = { made: new Date().toLocaleDateString('sv'), min: 5, years: {} };
  for (const yy of years) {
    const l = (await call('PARTICIPANT', { yy })).filter(r => !/^[\s-]*test$/i.test(title(r.프로그램명)) && +r.출석학생수 >= 5); let i = 0;
    for (const r of l) { const no = String(r.신청번호).trim(); if (!part[no]) { await wait(500); part[no] = row(r, summary(await call('ATTENDANCE', { sincheongNo: no }))); fs.writeFileSync(TMP, JSON.stringify(part)); } if (++i % 50 === 0) console.log(yy, i + '/' + l.length); }
    out.years[yy] = l.map(r => part[String(r.신청번호).trim()]); console.log(yy, '끝', l.length);
  }
  fs.writeFileSync(OUT, JSON.stringify(out)); console.log('저장', fs.statSync(OUT).size);
}
if (process.argv[1]?.endsWith('programs.mjs')) await main();
