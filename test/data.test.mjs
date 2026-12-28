import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { summary, cleanPrograms } from '../server/server.mjs';
import { row, title } from '../tools/programs.mjs';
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
test('비교과 공개 파일에는 정한 칸과 5명 이상인 인원만 있다', () => {
  const text = fs.readFileSync(new URL('../data/programs.json', import.meta.url), 'utf8'), B = JSON.parse(text), l = Object.values(B.years).flat();
  assert.ok(l.length > 100); assert.doesNotMatch(text, /성명|학번"|01\d-?\d{3,4}-?\d{4}|@/);
  for (const p of l) { assert.deepEqual(Object.keys(p), ['no', 'term', 'kind', 'name', 'from', 'to', 'n', 'unit']); assert.ok(p.n >= 5 && p.name); for (const v of Object.values(p.unit)) assert.ok(v >= 5); }
});
test('비교과를 묶을 때 이름과 학번, 연락처를 버린다', () => {
  const sum = summary([...Array(6)].map((_, i) => ({ 학번: '2099' + i, 성명: '가나다', 학부명: '가학부' }))), r = row({ 신청번호: '1', 학기: '1', 프로그램명: '취업지원 - 역량개발  특강 010-1234-5678', 출석학생수: '6' }, sum);
  assert.deepEqual([r.kind, r.name, r.unit], ['취업지원 - 역량개발', '특강', { 가학부: 6 }]); assert.doesNotMatch(JSON.stringify(r), /가나다|2099/); assert.equal(title('문의 a.b@c.kr'), '문의');
});
