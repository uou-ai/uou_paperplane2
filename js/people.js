// 시연 계정. 모두 지어낸 사람이다. role은 rules.js의 승인 단계 이름과 같다. sign은 단과대학 안에서 맡은 결재(staff: 부학장까지, top: 학장).
const { ST, PR, C, U } = globalThis.RULES;
const unitOf = p => Object.values(ST).find(s => s.cl.some(c => C[c].p === p)).u;
export const PEOPLE = [
  ...Object.entries(ST).map(([k, s]) => ({ id: s.no, name: s.n, role: 'stu', who: k, unit: s.u, kind: '학생', desc: `${s.m} ${s.y}학년` })),
  ...PR.map((p, i) => ({ id: 'P' + (101 + i), name: p, role: 'prof', prof: p, unit: unitOf(p), kind: '교원', desc: `담당교수, ${Object.values(C).filter(c => c.p === p).map(c => c.n.replace(/\(.*/, '')).join('·')}` })),
  { id: 'P201', name: '백두산', role: 'chair', unit: 'eng', kind: '교원', desc: `학부장, ${U.eng}` },
  { id: 'P202', name: '한라온', role: 'chair', unit: 'biz', kind: '교원', desc: `학부장, ${U.biz}` },
  { id: 'P301', name: '해밀찬', role: 'dean', unit: 'eng', sign: 'top', kind: '교원', desc: `단과대학 학장, ${U.eng}` },
  { id: 'P302', name: '가온결', role: 'dean', unit: 'biz', sign: 'top', kind: '교원', desc: `단과대학 학장, ${U.biz}` },
  { id: 'S101', name: '고은비', role: 'office', unit: 'eng', kind: '직원', desc: `학과사무실, ${U.eng}` },
  { id: 'S102', name: '나래울', role: 'office', unit: 'biz', kind: '직원', desc: `학과사무실, ${U.biz}` },
  { id: 'S201', name: '도하늬', role: 'dean', unit: 'eng', kind: '직원', sign: 'staff', desc: `단과대학 직원, ${U.eng}` },
  { id: 'S202', name: '라온솔', role: 'dean', unit: 'biz', kind: '직원', sign: 'staff', desc: `단과대학 직원, ${U.biz}` },
  { id: 'S301', name: '마루한', role: 'acad', unit: '', kind: '직원', desc: '학사관리팀, 조기취업 확인' },
  { id: 'admin', name: '관리자', role: 'admin', unit: '', kind: '관리자', desc: '모든 화면과 모든 단계' },
];
export const byId = id => PEOPLE.find(p => p.id.toLowerCase() === String(id || '').trim().toLowerCase());
// 화면별 권한. 관리 화면의 권한표도 이 값으로 그린다.
export const CAN = {
  신고하기: ['stu'], '신고 승인': ['prof', 'office', 'chair', 'dean', 'acad', 'admin'], 관리대장: ['office', 'admin'], '모든 단계 대신 처리': ['admin'],
  '취업 대시보드': ['stu', 'prof', 'office', 'chair', 'dean', 'acad', 'admin'], '내 계획 저장': ['stu'], '학생 포트폴리오 보기': ['prof', 'chair', 'admin'], '포트폴리오 의견': ['prof', 'chair', 'admin'], '자료 연결 상태': ['admin'],
};
export const can = (u, what) => CAN[what].includes(u.role);
