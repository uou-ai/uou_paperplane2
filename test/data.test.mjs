import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { summary, cleanPrograms } from '../server/server.mjs';
const text = fs.readFileSync(new URL('../data/career.json', import.meta.url), 'utf8'), D = JSON.parse(text);

test('공개 파일에는 개인 번호가 없고 가상 자료만 있다', () => { assert.equal(D.virtual, true); assert.doesNotMatch(text, /V\d{5}|가상번호|학번/); });
test('5명 미만은 어디에도 나오지 않는다', () => {
  let n = 0; const walk = o => { if (Array.isArray(o) && Array.isArray(o[0]) && (!o[0].length || Array.isArray(o[0][0]))) { for (const [, v] of o[0]) { assert.ok(v >= 5); n++; } if (o.length > 1) assert.ok(o[1] > 0); } else if (o && typeof o === 'object' && !Array.isArray(o)) for (const [k, v] of Object.entries(o)) if (!['items', 'r', 'base', 'cr'].includes(k)) walk(v); };
  walk(D.stats); assert.ok(n > 500);
});
test('직무마다 이수 비율과 취업처가 있다', () => { for (const m of D.majors) { const s = D.stats[m]; assert.ok(s.items.length > 25); for (const [j] of s.job[0]) { assert.equal(s.jobs[j].r.length, s.items.length); if (j !== '대학원 진학' && s.jobs[j].n >= 100) assert.ok(s.jobs[j].co[0].length, m + j); } for (const [c] of s.co[0]) assert.ok(D.companies[c] && s.cos[c]); } });
test('출석 자료는 이름과 학번을 버리고 인원만 남긴다', () => {
  const l = [...Array(12)].map((_, i) => ({ 학번: '2099' + i, 성명: '가나다', 대학명: '가대학', 학부명: i < 7 ? '가학부' : i < 10 ? '나학부' : '다학부', 학년: '3', 상태구분: '출석' })), s = summary(l);
  assert.doesNotMatch(JSON.stringify(s), /가나다|2099/); assert.deepEqual(s.학부, { list: [['가학부', 7]], rest: 5 }); assert.equal(summary(l.slice(0, 4)).small, true); assert.equal(summary(l.slice(0, 4)).n, null);
});
test('프로그램 자료는 정한 칸만 내보낸다', () => assert.deepEqual(Object.keys(cleanPrograms([{ 신청번호: '1', 성명: 'x' }])[0]).includes('성명'), false));
