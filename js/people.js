// 시연 계정. 모두 지어낸 사람이다. role은 rules.js의 승인 단계 이름과 같다. sign은 단과대학 안에서 맡은 결재(staff: 부학장까지, top: 학장).
// 학과마다 교수, 학과사무실, 학부(과)장이 있고 단과대학마다 직원과 학장이 있다. 학과를 늘리면 여기와 rules.js의 U·C·ST를 함께 늘린다.
const { ST, PR, C, U, COL, RO, SG, now, path } = globalThis.RULES;
const unitOf = p => Object.values(ST).find(s => s.cl.some(c => C[c].p === p)).u;
const CHAIR = { me: ['P201', '백두산'], ba: ['P202', '한라온'], ee: ['P203', '지리온'], cs: ['P204', '설악빈'], ch: ['P205', '가야솔'], pa: ['P206', '무등빛'] };
const OFFICE = { me: ['S101', '고은비'], ba: ['S102', '나래울'], ee: ['S103', '다솔빈'], cs: ['S104', '바람찬'], ch: ['S105', '소담빛'], pa: ['S106', '아라빛'] };
const TOP = { eng: ['P301', '해밀찬'], biz: ['P302', '가온결'] }, STAFF = { eng: ['S201', '도하늬'], biz: ['S202', '라온솔'] }, POST = { eng: '팀장', biz: '실장' }; // POST: 단과대학 직원의 직책
const list = (o, f) => Object.entries(o).map(([unit, [id, name]]) => ({ id, name, unit, ...f(unit) }));
export const PEOPLE = [
  ...Object.entries(ST).map(([k, s]) => ({ id: s.no, name: s.n, role: 'stu', who: k, unit: s.u, kind: '학생', desc: `${s.m} ${s.y}학년` })),
  ...PR.map((p, i) => ({ id: 'P' + (101 + i), name: p, role: 'prof', prof: p, unit: unitOf(p), kind: '교원', desc: `담당교수, ${Object.values(C).filter(c => c.p === p).map(c => c.n.replace(/\(.*/, '')).join('·')}` })),
  ...list(CHAIR, u => ({ role: 'chair', kind: '교원', desc: `학과장, ${U[u].n}` })),
  ...list(TOP, u => ({ role: 'dean', sign: 'top', kind: '교원', desc: `단과대학 학장, ${COL[u]}` })),
  ...list(OFFICE, u => ({ role: 'office', kind: '직원', desc: `학과사무실, ${U[u].n}` })),
  ...list(STAFF, u => ({ role: 'dean', sign: 'staff', kind: '직원', desc: `단과대학 ${POST[u]}, ${COL[u]}` })),
  { id: 'S301', name: '마루한', role: 'acad', unit: '', kind: '직원', desc: '학사관리팀, 조기취업 확인' },
  { id: 'admin', name: '관리자', role: 'admin', unit: '', kind: '관리자', desc: '모든 화면과 모든 단계' },
];
// 로그인 화면의 묶음. 학과마다 신고가 거쳐 가는 순서로 보여 준다.
const of = (role, unit) => PEOPLE.filter(p => p.role === role && p.unit === unit);
export const TEAMS = [...Object.entries(U).map(([k, u]) => [u.n, [...of('prof', k), ...of('office', k), ...of('chair', k)]]), ...Object.entries(COL).map(([k, n]) => [n, of('dean', k).sort((a, b) => a.sign < b.sign ? -1 : 1)]), ['공통', PEOPLE.filter(p => p.role === 'acad' || p.role === 'admin')]];
// 이 신고를 처리하는 사람을 순서대로. s: done(마침), now(지금 차례), wait(기다림), no(반려), stop(반려되어 진행 안 함)
export function chain(a) {
  const u = ST[a.who].u, at = now(a) ? a.st : a.dead ? -1 : 9, p = path(a), st = i => a.dead ? (i < a.st ? 'done' : i === a.st ? 'no' : 'stop') : i < at ? 'done' : i === at ? 'now' : 'wait';
  return p.flatMap((r, i) => r === 'prof' ? a.cs.map(c => ({ role: RO.prof, who: PEOPLE.find(x => x.prof === C[c.c].p), what: C[c.c].n, s: c.s === 'ok' ? 'done' : c.s === 'no' ? 'no' : st(i) }))
    : r === 'dean' ? [['staff', '부학장까지', 0, 3], ['top', '학장', 3, 4]].map(([g, what, lo, hi]) => ({ role: RO.dean, what, who: of('dean', U[u].col).find(x => x.sign === g), s: st(i) !== 'now' && st(i) !== 'no' ? st(i) : a.sg >= hi ? 'done' : a.sg >= lo ? st(i) : a.dead ? 'stop' : 'wait' }))
      : [{ role: RO[r], what: '', who: r === 'acad' ? PEOPLE.find(x => x.role === 'acad') : of(r, u)[0], s: st(i) }]);
}
export const byId = id => PEOPLE.find(p => p.id.toLowerCase() === String(id || '').trim().toLowerCase());
// 화면별 권한. 관리 화면의 권한표도 이 값으로 그린다.
export const CAN = {
  신고하기: ['stu'], '신고 승인': ['prof', 'office', 'chair', 'dean', 'acad', 'admin'], 관리대장: ['office', 'admin'], '모든 단계 대신 처리': ['admin'],
  '취업 대시보드': ['stu', 'prof', 'office', 'chair', 'dean', 'acad', 'admin'], '내 계획 저장': ['stu'], '학생 포트폴리오 보기': ['prof', 'chair', 'admin'], '포트폴리오 의견': ['prof', 'chair', 'admin'], '신고 통계': ['admin'], '자료 연결 상태': ['admin'],
};
export const can = (u, what) => CAN[what].includes(u.role);
