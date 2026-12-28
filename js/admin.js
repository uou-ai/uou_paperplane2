// 관리자 화면: 신고 통계(report.js), 권한표, 자료 연결 상태, 학교 비교과 참가 현황
import { E, N, say, box, bars, columns } from './ui.js';
import * as store from './store.js';
import { PEOPLE, CAN } from './people.js';
import * as report from './report.js';
const { RO, U } = globalThis.RULES, ROLES = { ...RO, admin: '관리자' };
let ctx, A = {};
export const init = c => { ctx = c; report.init(c); };
export const count = () => 0;
const roll = l => `<div class="scroll"><table class="t"><thead><tr><th>번호</th><th>이름</th><th>구분</th><th>맡은 일</th></tr></thead><tbody>${l.map(p => `<tr><td>${p.id}</td><td>${E(p.name)}</td><td>${p.kind}</td><td>${E(p.desc)}</td></tr>`).join('')}</tbody></table></div>`;
const rights = () => `<p>누가 무엇을 볼 수 있는지 정한 표입니다. 화면도 이 표대로 열립니다.</p><div class="scroll"><table class="t rights"><thead><tr><th>기능</th>${Object.values(ROLES).map(r => `<th>${r}</th>`).join('')}</tr></thead><tbody>${Object.entries(CAN).map(([k, l]) => `<tr><th>${k}</th>${Object.keys(ROLES).map(r => `<td>${l.includes(r) ? '<b>가능</b>' : '<span aria-label="없음">-</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<h3>교직원 계정 ${PEOPLE.filter(p => p.role !== 'stu').length}개</h3>${roll(PEOPLE.filter(p => p.role !== 'stu'))}<h3>학생 계정 ${PEOPLE.filter(p => p.role === 'stu').length}개</h3>${Object.entries(U).map(([k, u]) => { const l = PEOPLE.filter(p => p.role === 'stu' && p.unit === k); return `<details><summary>${u.n} ${l.length}명</summary>${roll(l)}</details>`; }).join('')}<div class="act"><button type="button" class="danger" id="wipe">신고와 포트폴리오를 모두 지우기</button></div>`;
const line = (n, ok, t) => `<tr><th>${n}</th><td><span class="chip ${ok ? 'ok' : 'hold'}">${ok ? '연결됨' : '연결 전'}</span></td><td>${t}</td></tr>`;
function source(D) {
  const s = store.server, P = A.prog, yy = A.yy || String(new Date().getFullYear() - 1);
  let h = `<div class="scroll"><table class="t"><tbody>${line('취업·교과·자격증', !D.virtual, D.virtual ? '학교 API를 아직 받지 못해 연습용 가상 자료를 씁니다.' : `받은 자료 ${N(D.total)}명, ${D.made} 정리`)}${line('비교과 참가자현황', s?.programs, s?.programs ? '프로그램별 신청·출석 인원을 바로 받아 옵니다.' : '학교 비교과 화면은 미리 받아 둔 자료를 씁니다. 바로 받아 오려면 키가 있는 노트북에서 실행하세요.')}${line('비교과 참석자출석', s?.attendance, s?.attendance ? '학번과 성명은 서버에서 버리고 5명 이상 묶은 인원만 보여 줍니다.' : '학부별 인원으로 묶어 미리 받아 둔 자료를 씁니다.')}${line('학교 AI', s?.ai, s?.ai ? '포트폴리오의 AI 설명에 씁니다. 이름과 학번은 보내지 않습니다.' : '키가 있는 노트북에서 실행하면 연결됩니다.')}${line('신고와 포트폴리오 저장', true, '이 브라우저에만 저장합니다. 다른 기기와는 아직 나누지 않습니다.')}</tbody></table></div>`;
  if (!s?.programs) return h;
  h += `<h2>학교 비교과 참가 현황</h2><form id="af" class="line"><label class="f">연도<select id="ayy">${[0, 1, 2, 3].map(i => new Date().getFullYear() - i).map(y => `<option ${String(y) === yy ? 'selected' : ''}>${y}</option>`).join('')}</select></label><button class="go">불러오기</button></form>`;
  if (P === 'wait') return h + '<p class="s">학교 자료를 받는 중입니다.</p>'; if (typeof P === 'string') return h + `<p class="bad">${E(P)}</p>`; if (!P) return h;
  const num = p => Number(p.출석학생수) || 0, top = [...P].sort((a, b) => num(b) - num(a)).slice(0, 15), term = {}, month = {}; for (const p of P) { const t = p.학기 + '학기'; term[t] = (term[t] || 0) + 1; const m = p.시작일자.slice(4, 6); if (m) month[m + '월'] = (month[m + '월'] || 0) + 1; }
  const C = A.att;
  return h + `<p class="head">${E(A.yy)}년 프로그램 <strong>${N(P.length)}개</strong>, 출석 연인원 <strong>${N(P.reduce((a, p) => a + num(p), 0))}명</strong></p><div class="grid">${box('시작한 달', columns([Object.entries(month)], { cap: '월별 프로그램 수', unit: '개' }))}${box('학기', bars([Object.entries(term).sort((a, b) => b[1] - a[1])], P.length, { unit: '개', cap: '학기별 프로그램 수' }))}
<section class="box full"><h3>출석 인원이 많은 프로그램</h3><p class="s">누르면 어느 학부 학생이 왔는지 볼 수 있습니다.</p><ul class="found">${top.map(p => `<li><span><b>${E(p.프로그램명)}</b><small>${E(p.학기)}학기, 교육 ${E(p.교육시간)}시간, 신청 ${N(p.신청학생수 || 0)}명, 출석 ${N(num(p))}명</small></span><button type="button" data-att="${E(p.신청번호)}" aria-pressed="${A.no === p.신청번호}">학부 보기</button></li>`).join('')}</ul></section>
${A.no ? `<section class="box full" id="att"><h3>참석 학생의 소속</h3>${C === 'wait' ? '<p class="s">받는 중입니다.</p>' : typeof C === 'string' ? `<p class="bad">${E(C)}</p>` : C.small ? '<p class="s">참석자가 5명 미만이라 보여 주지 않습니다.</p>' : `<p class="s">모두 ${N(C.n)}명입니다. 5명 미만인 소속은 합쳐서 숨겼습니다.</p><div class="grid">${['대학', '학부', '학년'].map(k => box(k, bars([C[k].list, C[k].rest], C.n, { cap: k + '별 인원' }))).join('')}</div>`}</section>` : ''}</div>`;
}
export function view(me, t, D) { const tabs = [['stats', '신고 통계'], ['rights', '권한과 계정'], ['data', '자료 연결']]; if (!tabs.some(x => x[0] === t)) t = 'stats';
  return `<div class="page"><header class="top"><h1>관리</h1><nav class="tabs" aria-label="관리 화면">${tabs.map(([k, n]) => `<a href="#admin/${k}" ${k === t ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav></header>${t === 'data' ? source(D) : t === 'rights' ? rights() : report.view()}</div>`; }
document.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b || ctx?.me?.role !== 'admin') return;
  if (b.id === 'wipe') { if (confirm('이 브라우저에 저장된 신고와 포트폴리오를 모두 지울까요? 되돌릴 수 없습니다.')) { store.reset(); ctx.draw(); say('신고와 포트폴리오를 모두 지웠습니다'); } }
  else if (b.dataset.att) { const no = A.no = b.dataset.att; A.att = 'wait'; ctx.draw(); let v; try { v = await store.attendance(no); } catch (x) { v = x.message; } if (A.no === no) { A.att = v; ctx.draw(); document.querySelector('#att')?.scrollIntoView({ block: 'nearest' }); } } });
document.addEventListener('submit', async e => { if (e.target.id !== 'af') return; e.preventDefault(); A = { yy: document.querySelector('#ayy').value, prog: 'wait' }; const yy = A.yy; ctx.draw(); let v; try { v = await store.programs(yy); } catch (x) { v = x.message; } if (A.yy === yy) { A.prog = v; ctx.draw(); } });
