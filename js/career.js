// 취업길라잡이. 취업 현황(그래프) → 직무와 취업처 고르기 → 선배 따라가기 → 포트폴리오에 학기별로 저장
import { $, E, N, pct, say, box, bars, donut, columns } from './ui.js';
import * as store from './store.js';
import { can } from './people.js';
const { ST, U, C, today, md } = globalThis.RULES;
const TERMS = [1, 2, 3, 4].flatMap(y => [y + '-1', y + '-2']), TN = t => `${t[0]}학년 ${t[2]}학기`, KIND = { c: '교과', a: '비교과', k: '자격증' }, COLOR = ['#00804a', '#e09a00', '#2a78d6', '#c2532d', '#7c5cc4', '#1a9e9e'];
// 연습용 학생이 지금까지 한 것. 필수·기초 과목은 지난 학기까지 모두 들은 것으로 본다.
const PAST = { h: ['3-2', 'c:전산기계제도(CAD)', 'c:동역학', 'c:생산가공공학', 'c:자동차공학', 'a:신입생 진로탐색 캠프', 'a:자작자동차 동아리', 'k:컴퓨터활용능력 1급'], m: ['4-2', 'c:동역학', 'c:열전달', 'c:유체기계', 'c:에너지시스템', 'a:단기 현장실습', 'a:면접·자기소개서 캠프', 'k:일반기계기사'], s: ['3-2', 'c:열전달', 'c:품질경영', 'a:전공 튜터링'], n: ['2-2', 'a:학습공동체', 'k:컴퓨터활용능력 1급'], y: ['3-2', 'c:지방자치론', 'c:헌법', 'a:봉사 리더십', 'k:한국사능력검정'], e: ['3-2', 'c:마이크로프로세서', 'c:전기기기', 'a:전공 튜터링'], c: ['3-2', 'c:데이터베이스', 'c:웹프로그래밍', 'a:정보보안 동아리'], g: ['3-2', 'c:기기분석', 'c:고분자공학', 'a:산업안전 교육과정'] };
const must = i => /필수|기초/.test(i.kind);
// 위에 따로 적지 않은 학생은 학번과 항목 이름으로 정해, 볼 때마다 같은 이력이 나오게 한다(지어낸 것). 열 가지 중 세 가지쯤 한 것으로 본다.
const luck = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 100; };
const guess = (who, i, t, same) => i.t <= t && (same || !i.id.startsWith('c:')) && luck(ST[who].no + i.id) < 30;
let ctx, G = {};
export const init = c => { ctx = c; };
export const count = () => 0;
export const enter = () => { G = {}; };
const fresh = (major, job = '', co = '') => ({ id: 0, major, job, co, items: {}, own: [], memo: '' }), snap = () => JSON.stringify(G.W);
export const dirty = () => !!(ctx?.me?.role === 'stu' && G.W?.job && snap() !== G.saved);

function start(me, D) {
  if (G.major) return; const own = me.who ? ST[me.who].m : '', mine = store.load().plans.filter(p => p.who === me.who && me.who);
  G = { major: D.majors.includes(own) ? own : D.majors[0], job: '', co: '', all: false, W: null, saved: '' };
  const last = mine.sort((a, b) => a.at < b.at ? 1 : -1)[0]; last && D.stats[last.major] ? open_(last) : (G.W = fresh(G.major), G.saved = snap());
}
function open_(p) { G.W = { id: p.id, major: p.major, job: p.job, co: p.co, items: { ...p.items }, own: p.own.map(o => ({ ...o })), memo: p.memo }; G.saved = snap(); G.major = p.major; G.job = p.job; G.co = p.co; }
const past = (who, st, major) => { const [t, ...l] = PAST[who] || [ST[who].y + '-2'], same = ST[who].m === major, o = {}; for (const i of st.items) if (l.includes(i.id) || !PAST[who] && guess(who, i, t, same) || same && must(i) && i.t <= t) o[i.id] = i.t > t ? t : i.t; return { t, next: TERMS[Math.min(7, TERMS.indexOf(t) + 1)], o }; };
// 고른 직무·취업처로 간 선배의 이수 비율. 취업처 인원이 적으면 직무 전체 비율을 쓴다.
const rates = (st, job, co) => { const j = st.jobs[job]; return j ? { r: co && j.cr?.[co] || j.r, byCo: !!(co && j.cr?.[co]), n: co && j.cr?.[co] ? j.co[0].find(x => x[0] === co)?.[1] : j.n } : null; };
const rows = (st, r) => st.items.map((i, x) => ({ ...i, r: r[x], b: st.base[x], up: r[x] - st.base[x] }));
const key = i => !must(i) && (i.r >= 40 || i.up >= 10), best = i => !must(i) && (i.r >= 50 || i.up >= 15);
const goal = (job, co) => E(job) + (co ? `<small>${E(co)}</small>` : '');

/* 1. 취업 현황 */
function map(me, D) {
  const all = G.major === '전체', s = D.stats[G.major], j = G.job && s.jobs[G.job], c = G.co && s.cos[G.co], g = j || s, info = D.companies[G.co];
  const colors = Object.fromEntries((s.field[0] || []).slice(0, 6).map((x, i) => [x[0], COLOR[i]])), where = j ? `${E(G.job)} 직무로 갔습니다.` : c ? `${E(G.co)}에 갔습니다.` : '어디로 갔는지 보여 줍니다.', nn = j ? j.n : c ? c.n : s.n;
  let h = `<div class="pickrow" role="group" aria-label="전공 고르기">${['전체', ...D.majors].map(m => `<button type="button" data-major="${E(m)}" aria-pressed="${m === G.major}">${E(m)}</button>`).join('')}</div>
<p class="head"><b>${all ? '모든 전공' : E(G.major)}</b> 졸업생 <strong>${N(nn)}명</strong>이 ${where} ${me.role === 'stu' ? '막대를 눌러 가고 싶은 직무와 취업처를 고르세요.' : '막대를 누르면 그 직무나 취업처만 볼 수 있습니다.'}</p>`;
  if (G.job || G.co) h += `<div class="chosen"><p>${G.job ? `<span>직무 <b>${E(G.job)}</b><button type="button" data-clear="job" aria-label="직무 선택 지우기">지우기</button></span>` : '<span class="s">직무도 골라 주세요</span>'}${G.co ? `<span>취업처 <b>${E(G.co)}</b>${info ? ` <small>${info.filter(Boolean).map(E).join(', ')}</small>` : ''}<button type="button" data-clear="co" aria-label="취업처 선택 지우기">지우기</button></span>` : ''}</p>${all ? '<span class="s">따라가려면 전공을 하나 골라 주세요.</span>' : G.job ? `<button type="button" class="go" id="follow">선배가 걸어온 길 보기</button>` : ''}</div>`;
  const jobs = c ? [c.job[0], c.job[1]] : s.job, cos = j ? j.co : s.co;
  h += `<div class="grid dash">${box('업종', donut(g.field, colors, { cap: '업종별 인원', mid: j ? '직무 안에서' : '취업자' }), 'w3')}
${box(c ? `${E(G.co)}에 간 선배의 직무` : '직무', bars(jobs, c ? c.n : s.n, { pick: 'job', on: G.job, cap: '직무별 인원' }), 'w4', '많이 간 순서입니다.')}
${box(j ? `${E(G.job)} 직무의 취업처` : '취업처', G.job !== '대학원 진학' ? bars(cos, g.n, { pick: 'co', on: G.co, max: 12, cap: '취업처별 인원' }) : '<p class="empty">취업처가 없는 진로입니다.</p>', 'w5', D.virtual ? '회사 이름은 지어낸 것입니다.' : '취업 직장명입니다.')}
${box('기업 유형', bars(g.type, g.n, { cap: '기업 유형별 인원' }), all ? 'w3' : 'w4')}${box('근무 지역', bars(g.region, g.n, { cap: '지역별 인원' }), all ? 'w3' : 'w4')}${box('졸업연도', columns(c && !j ? c.year : g.year, { cap: '졸업연도별 인원' }), all ? 'w3' : 'w4')}${all && s.major ? box('전공별 졸업생', bars(s.major, s.n, { pick: 'major', cap: '전공별 인원' }), 'w3') : ''}</div>`;
  return h;
}

/* 2. 선배 따라가기 */
function path(me, D) {
  const st = D.stats[G.major], R = G.major !== '전체' && G.job && rates(st, G.job, G.co);
  if (!R) return `<div class="empty big"><p>먼저 취업 현황에서 전공과 직무를 골라 주세요. 직무를 고르면 그 일을 하는 선배가 학기마다 무엇을 했는지 보여 줍니다.</p><a class="btn go" href="#career/map">직무 고르러 가기</a></div>`;
  const stu = me.role === 'stu', P = stu ? past(me.who, st, G.major) : null, W = stu ? G.W : null, l = rows(st, R.r), ks = l.filter(key), show = l.filter(i => G.all ? i.r >= 5 : key(i)), up = [...ks].sort((a, b) => b.up - a.up).slice(0, 6);
  const cos = (st.jobs[G.job].co?.[0] || []);
  let h = `<section class="strip goal"><div><h2>${goal(G.job, G.co)}</h2><p>${E(G.major)} 선배 ${N(R.n)}명의 기록입니다.${G.co && !R.byCo ? ` ${E(G.co)}에 간 선배는 10명이 안 되어 직무 전체 비율로 보여 줍니다.` : ''}</p></div><label class="inl">취업처 바꾸기 <select id="cosel"><option value="">직무 전체</option>${cos.map(([n, v]) => `<option value="${E(n)}" ${n === G.co ? 'selected' : ''}>${E(n)} (${N(v)}명)</option>`).join('')}${G.co && !cos.some(x => x[0] === G.co) ? `<option selected value="${E(G.co)}">${E(G.co)}</option>` : ''}</select></label></section>
${up.length ? `<section class="lift"><h3>이 길을 간 선배가 유난히 많이 한 것</h3><p class="s">막대는 이 길 선배, 세로선은 ${E(G.major)} 전체 비율입니다.</p><ul>${up.map(i => `<li><span>${E(i.name)}<small>${KIND[i.k]}</small></span>${meter(i)}<b>${i.r}%<small>전체 ${i.b}%</small></b></li>`).join('')}</ul></section>` : ''}
<div class="act"><label class="inl"><input type="checkbox" id="showall" ${G.all ? 'checked' : ''}> 필수 과목과 적게 한 것까지 보기</label>${stu ? `<button type="button" id="addall">추천 항목 한 번에 담기</button><a class="btn go" href="#career/port">포트폴리오 보기 (${Object.keys(W.items).length + W.own.length}개 담음)</a>` : ''}</div>
<div class="years">${[1, 2, 3, 4].map(y => `<section><h3>${y}학년</h3>${[1, 2].map(t => { const q = show.filter(i => i.t === y + '-' + t); return `<h4>${t}학기</h4>${q.length ? `<ul>${q.map(i => { const d = P?.o[i.id], w = W?.items[i.id]; return `<li class="${d ? 'did' : w ? 'plan' : ''}"><div><b>${E(i.name)}</b><small>${i.k === 'c' ? i.kind : KIND[i.k] + (i.kind && i.kind !== KIND[i.k] ? ', ' + E(i.kind) : '')}</small></div>${meter(i)}<span class="r">${i.r}%</span>${!stu ? '' : d ? '<span class="tag">했어요</span>' : `<button type="button" data-item="${E(i.id)}" aria-pressed="${!!w}" aria-label="${E(i.name)} ${w ? '빼기' : '담기'}">${w ? '담음' : '담기'}</button>`}</li>`; }).join('')}</ul>` : '<p class="s">두드러진 항목이 없습니다.</p>'}`; }).join('')}</section>`).join('')}</div>
<p class="s">비율은 그 길로 간 선배 가운데 해 본 사람의 비율입니다. 했다고 해서 취업이 보장되는 것은 아닙니다. 5명 미만이 한 항목은 표시하지 않습니다.</p>`;
  return h;
}
const meter = i => `<span class="mt" data-tip="${E(`${i.name}: 이 길 선배 ${i.r}%, 전공 전체 ${i.b}%`)}" tabindex="0"><i style="width:${i.r}%"></i><u style="left:${i.b}%"></u></span>`;

/* 3. 포트폴리오 */
function sheet(W, who, D, edit) {
  const st = D.stats[W.major], P = past(who, st, W.major), R = rates(st, W.job, W.co), info = D.companies[W.co], by = Object.fromEntries(st.items.map(i => [i.id, i])), ks = R ? rows(st, R.r).filter(key) : [], did = ks.filter(i => P.o[i.id]).length, pl = ks.filter(i => !P.o[i.id] && W.items[i.id]).length, S = ST[who];
  const at = t => ({ d: Object.entries(P.o).filter(([, x]) => x === t).map(([id]) => by[id]), p: Object.entries(W.items).filter(([id, x]) => x === t && by[id] && !P.o[id]).map(([id]) => by[id]), o: W.own.map((o, i) => ({ ...o, i })).filter(o => o.t === t) });
  const mv = (t, a) => edit ? `<select ${a} aria-label="학기 옮기기">${TERMS.filter(x => x >= P.next).map(x => `<option value="${x}" ${x === t ? 'selected' : ''}>${x}</option>`).join('')}</select>` : '';
  return `<section class="dest"><div class="me"><p>${E(S.n)}, ${E(W.major)} ${S.y}학년</p><h2>${E(W.job)}</h2><p class="co-name">${W.co ? E(W.co) : W.job === '대학원 진학' ? '대학원' : '취업처를 아직 고르지 않음'}</p>${info ? `<p class="s">${info.filter(Boolean).map(E).join(', ')}</p>` : ''}</div>
<div class="ready"><p>선배가 많이 한 ${ks.length}개 가운데</p><div class="two" role="img" aria-label="한 것 ${did}개, 계획한 것 ${pl}개, 남은 것 ${ks.length - did - pl}개"><i class="d" style="flex:${did}"></i><i class="p" style="flex:${pl}"></i><i style="flex:${Math.max(0, ks.length - did - pl)}"></i></div><ul><li><i class="d"></i>한 것 <b>${did}</b></li><li><i class="p"></i>계획한 것 <b>${pl}</b></li><li><i></i>남은 것 <b>${ks.length - did - pl}</b></li></ul></div></section>
<ol class="fly wide">${TERMS.map(t => `<li class="${t <= P.t ? 'on' : ''} ${t === P.next && P.next !== P.t ? 'now' : ''}"><b>${t}</b><small>${t <= P.t ? '지남' : `${at(t).p.length + at(t).o.length}개 계획`}</small></li>`).join('')}<li class="end"><b>${E(W.co || W.job)}</b><small>${W.co ? E(W.job) : '목표'}</small></li></ol>
<div class="terms">${TERMS.map(t => { const x = at(t), rq = x.d.filter(must), op = x.d.filter(i => !must(i)); return `<section class="${t <= P.t ? 'gone' : ''}"><h3>${TN(t)}</h3>${rq.length ? `<details><summary>필수·기초 ${rq.length}과목 이수</summary><p class="s">${rq.map(i => E(i.name)).join(', ')}</p></details>` : ''}<ul>${op.map(i => `<li class="did"><b>${E(i.name)}</b><small>${KIND[i.k]}, 했어요</small></li>`).join('')}${x.p.map(i => `<li class="plan"><b>${E(i.name)}</b><small>${KIND[i.k]}</small>${mv(t, `data-mv="${E(i.id)}"`)}${edit ? `<button type="button" data-item="${E(i.id)}" aria-label="${E(i.name)} 빼기">빼기</button>` : ''}</li>`).join('')}${x.o.map(o => `<li class="plan"><b>${E(o.n)}</b><small>${o.real ? '학교 비교과' : '직접 적음'}</small>${mv(t, `data-omv="${o.i}"`)}${edit ? `<button type="button" data-odel="${o.i}" aria-label="${E(o.n)} 빼기">빼기</button>` : ''}</li>`).join('')}</ul>${!x.d.length && !x.p.length && !x.o.length ? `<p class="s">${t <= P.t ? '기록이 없습니다.' : '아직 계획이 없습니다.'}</p>` : ''}</section>`; }).join('')}</div>`;
}
const says = p => p?.comments?.length ? `<section class="says"><h3>교수 의견</h3><ul>${p.comments.map(c => `<li><b>${E(c.w)}</b> <small>${md(c.t)}</small><p>${E(c.x)}</p></li>`).join('')}</ul></section>` : '';
function port(me, D) {
  const W = G.W, mine = store.load().plans.filter(p => p.who === me.who), d = dirty(), next = W.job && past(me.who, D.stats[W.major], W.major).next;
  let h = mine.length ? `<div class="saved"><h3>저장한 길</h3>${mine.map(p => `<button type="button" data-plan="${p.id}" aria-pressed="${p.id === W.id}"><b>${E(p.job)}</b> ${E(p.co || '')}<small>${md(p.at)} 저장${p.comments.length ? `, 의견 ${p.comments.length}` : ''}</small></button>`).join('')}</div>` : '';
  if (!W.job) return h + `<div class="empty big"><p>아직 목표가 없습니다. 직무와 취업처를 고르면 선배가 한 것을 학기별로 담아 저장할 수 있습니다.</p><a class="btn go" href="#career/map">직무 고르러 가기</a></div>`;
  const cur = mine.find(p => p.id === W.id);
  return h + `<div class="act top-act"><button type="button" class="go" id="save" ${d ? '' : 'disabled'}>${W.id ? '바뀐 내용 저장' : '포트폴리오 저장'}</button><span class="s">${d ? '저장하지 않은 내용이 있습니다.' : `${cur ? md(cur.at) + ' 저장했습니다.' : ''}`}</span><a class="btn" href="#career/path">선배 기록에서 더 담기</a><button type="button" id="print">인쇄</button>${W.id ? '<button type="button" class="danger" id="del">이 길 지우기</button>' : ''}</div>${sheet(W, me.who, D, true)}${aiBox(me, D)}${says(cur)}
<div class="split even"><section class="pane"><h3>직접 적어 넣기</h3><form id="ownf" class="line"><label class="f">할 일<input id="own" maxlength="40" required placeholder="예: 전공 스터디 만들기"></label><label class="f">학기<select id="ownt">${TERMS.filter(t => t >= next).map(t => `<option value="${t}">${TN(t)}</option>`).join('')}</select></label><button>넣기</button></form><label class="f">메모<textarea id="memo" maxlength="400" rows="4" placeholder="이 길을 고른 이유나 궁금한 점을 적어 두세요.">${E(W.memo)}</textarea></label></section>
<section class="pane"><h3>학교에서 실제로 연 비교과 찾기</h3>${finder()}</section></div>`;
}
// AI 설명. 계획이 바뀌면 전에 받은 글은 숨긴다.
const aiAsk = (me, D) => { const W = G.W, P = past(me.who, D.stats[W.major], W.major); return { major: W.major, job: W.job, co: W.co, next: P.next, have: Object.keys(P.o), plan: { ...W.items } }; };
function aiBox(me, D) {
  const a = G.ai?.k === JSON.stringify(aiAsk(me, D)) ? G.ai : {}, on = store.server?.ai;
  return `<section class="aibox"><h3>AI 설명</h3>${a.text ? `<p class="txt">${E(a.text)}</p><p class="s">비율은 프로그램이 계산했고 문장은 학교 AI가 썼습니다. 틀릴 수 있으니 과목과 자격은 학과에서 확인하세요.</p>` : on ? `<p>지금까지 한 것과 계획을 학교 AI가 글로 설명합니다.</p><div class="act"><button type="button" class="go" id="askai" ${a.busy ? 'disabled' : ''}>${a.busy ? 'AI가 쓰고 있습니다' : a.err ? '다시 받기' : 'AI 설명 받기'}</button><span class="s">${a.err ? E(a.err) : '전공, 직무, 취업처, 학기, 고른 항목만 보냅니다. 이름과 학번, 직접 적은 내용은 보내지 않습니다.'}</span></div>` : '<p class="s">학교 AI 키가 있는 노트북에서 실행하면 이 계획을 AI가 글로 설명해 줍니다. 이 주소에서는 키를 쓸 수 없어 보여 주지 않습니다.</p>'}</section>`;
}
async function askAi(me, D) { const v = aiAsk(me, D), k = JSON.stringify(v), g = G; g.ai = { k, busy: 1 }; ctx.draw(); let a; try { a = { k, text: await store.explain(v) }; } catch (x) { a = { k, err: x.message }; } if (g !== G || G.ai?.k !== k) return; G.ai = a; if (ctx.tab === 'port') ctx.draw(); say(a.text ? 'AI 설명을 받았습니다' : a.err); }
// 학교 비교과에서 이름으로 찾아 계획에 넣는다.
const nm = p => p.name.replace(/^\(20\d\d-[^)]*\)\s*/, ''), found = (p, yy, extra = '') => `<li><span><b>${E(nm(p))}</b><small>${E(p.kind)}${p.kind ? ', ' : ''}${yy}년 ${E(p.term)}학기, ${p.times > 1 ? `${p.times}번 열려 ` : ''}모두 ${N(p.n)}명 참석</small>${extra}</span>${ctx.me.role === 'stu' ? `<button type="button" data-prog="${E(nm(p))}" aria-label="${E(nm(p))} 담기">담기</button>` : ''}</li>`;
function finder() {
  const B = need(); if (typeof B === 'string') return B;
  const q = (G.pq || '').trim().toLowerCase(), l = q ? Object.keys(B.years).sort().reverse().flatMap(y => B.years[y].filter(p => (p.kind + p.name).toLowerCase().includes(q)).map(p => [p, y])) : [];
  return `<form id="pf" class="line"><label class="f">프로그램 이름<input id="pq" value="${E(G.pq || '')}" placeholder="예: 취업, 코딩, 현장실습"></label><button>찾기</button></form>${q ? `<p class="s">${N(l.length)}개를 찾았습니다.${l.length > 20 ? ' 20개만 보여 줍니다.' : ''}</p><ul class="found">${l.slice(0, 20).map(([p, y]) => found(p, y)).join('')}</ul>` : '<p class="s"><a href="#career/club">우리 학부 학생이 많이 간 비교과 보기</a></p>'}`;
}
// 비교과 파일은 처음 쓸 때 한 번 읽는다. 읽는 동안에는 안내 문장을 돌려준다.
function need() {
  if (G.book) return G.book; if (G.bookErr) return `<p class="bad">${E(G.bookErr)}</p>`;
  const g = G; store.clubs().then(b => { g.book = b; }, e => { g.bookErr = e.message; }).then(() => { if (g === G && ['club', 'port'].includes(ctx.tab)) ctx.draw(); });
  return '<p class="s">학교 비교과를 불러오는 중입니다.</p>';
}

/* 학교 비교과: 학부별로 많이 간 프로그램. 전공 이름이 가상 자료와 달라 비슷한 학부를 이어 둔다. */
// 같은 학기에 같은 이름으로 여러 번 연 것은 하나로 합친다.
const merge = l => { const m = new Map(); for (const p of l) { const k = p.term + p.kind + nm(p), o = m.get(k); if (!o) m.set(k, { ...p, unit: { ...p.unit }, times: 1 }); else { o.n += p.n; o.times++; for (const [u, v] of Object.entries(p.unit)) o.unit[u] = (o.unit[u] || 0) + v; } } return [...m.values()]; };
const NEAR = { 기계공학: ['기계공학부', '미래모빌리티공학부'], 전기전자공학: ['전기공학부', '전기전자융합학부'], 경영학: ['경영학부', '경영경제융합학부'], 컴퓨터공학: ['IT융합학부', 'ICT융합학부'], 화학공학: ['화학공학부', '에너지화학공학부'], 행정학: ['사회과학부', '공공인재학부'] };
function club(me) {
  const B = need(); if (typeof B === 'string') return B;
  const F = G.club ??= { yy: B.years['2025'] ? '2025' : Object.keys(B.years)[0], u: me.role === 'stu' && NEAR[ST[me.who].m] ? '*' + ST[me.who].m : '', t: '' };
  const L = merge(B.years[F.yy]), mine = F.u[0] === '*' ? NEAR[F.u.slice(1)] : F.u ? [F.u] : null, of = p => mine ? mine.reduce((a, u) => a + (p.unit[u] || 0), 0) : p.n, units = {};
  for (const p of L) for (const [u, v] of Object.entries(p.unit)) units[u] = (units[u] || 0) + v;
  const l = L.filter(p => (!F.t || p.term === F.t) && of(p)).sort((a, b) => of(b) - of(a)), sum = l.reduce((a, p) => a + of(p), 0), kind = {}, top = l[0] ? of(l[0]) : 1; for (const p of l) { const k = p.kind || '기타'; kind[k] = (kind[k] || 0) + of(p); }
  const opt = (v, n, on) => `<option value="${E(v)}" ${v === on ? 'selected' : ''}>${E(n)}</option>`, who = !mine ? '모든 학부' : mine.join('와 ').replace('부와 ', '부, ');
  return `<div class="line picks"><label class="f">학부<select id="cu">${opt('', '모든 학부', F.u)}<optgroup label="전공과 가까운 학부">${Object.entries(NEAR).map(([m, x]) => opt('*' + m, `${m} (${x.join(', ')})`, F.u)).join('')}</optgroup><optgroup label="학부 하나">${Object.entries(units).sort((a, b) => b[1] - a[1]).map(([u]) => opt(u, u, F.u)).join('')}</optgroup></select></label><label class="f">연도<select id="cy">${Object.keys(B.years).sort().reverse().map(y => opt(y, y + '년', F.yy)).join('')}</select></label><label class="f">학기<select id="ct2">${opt('', '모든 학기', F.t)}${opt('1', '1학기', F.t)}${opt('2', '2학기', F.t)}</select></label></div>
<p class="head"><b>${E(who)}</b> 학생이 ${F.yy}년에 간 비교과 <strong>${N(l.length)}개</strong>, 참석 연인원 ${N(sum)}명</p>
${l.length ? `<div class="grid dash">${box('무엇을 하러 갔나', bars([Object.entries(kind).sort((a, b) => b[1] - a[1])], sum, { max: 12, cap: '종류별 참석 연인원' }), 'w5', '한 사람이 여러 번 가면 여러 번 셉니다.')}
<section class="box w7"><h3>많이 간 프로그램</h3><p class="s">${me.role === 'stu' ? '마음에 드는 것을 담으면 내 포트폴리오의 다음 학기에 들어갑니다.' : '참석 인원이 많은 순서입니다.'}</p><ul class="found">${l.slice(0, G.more ? 60 : 12).map(p => found(p, F.yy, `<span class="pb"><i style="width:${Math.max(2, Math.round(of(p) / top * 100))}%"></i></span><em>${mine ? '이 학부 ' : ''}${N(of(p))}명</em>`)).join('')}</ul>${l.length > 12 && !G.more ? '<button type="button" id="more">더 보기</button>' : ''}</section></div>` : '<p class="empty">이 조건에 맞는 비교과가 없습니다.</p>'}
<p class="s">학교 비교과 API로 ${E(B.made)}에 받은 자료입니다. 참석자가 5명 미만인 프로그램과 학부는 빼고 보여 줍니다. 같은 프로그램이 올해도 열리는지는 학교에 확인하세요.</p>`;
}

/* 4. 학생 포트폴리오(교원) */
const seesPlan = (p, me) => me.role === 'admin' || (me.role === 'chair' ? ST[p.who].u === me.unit : ST[p.who].cl.some(c => C[c].p === me.prof));
function folio(me, D) {
  const l = store.load().plans.filter(p => D.stats[p.major] && seesPlan(p, me)), p = l.find(x => x.id === G.look) || l[0];
  if (!p) return `<div class="empty big"><p>저장된 포트폴리오가 없습니다. ${me.role === 'prof' ? '담당 과목을 듣는' : me.role === 'chair' ? '소속' : ''} 학생이 저장하면 여기에 보입니다.</p></div>`;
  return `<div class="saved">${l.map(x => `<button type="button" data-look="${x.id}" aria-pressed="${x === p}"><b>${E(ST[x.who].n)}</b> ${E(x.job)}<small>${E(x.co || '취업처 미정')}, ${md(x.at)} 저장</small></button>`).join('')}</div>${sheet(p, p.who, D, false)}${p.memo ? `<section class="says"><h3>학생 메모</h3><p>${E(p.memo)}</p></section>` : ''}${says(p)}<form id="cf" data-id="${p.id}"><label class="f">의견 남기기<input id="ct" maxlength="200" required placeholder="학생 포트폴리오에 함께 보입니다"></label><button class="go">의견 남기기</button></form>`;
}

const tabsOf = me => [['map', '취업 현황'], ['path', '선배 따라가기'], ['club', '학교 비교과'], ...(me.role === 'stu' ? [['port', '내 포트폴리오']] : can(me, '학생 포트폴리오 보기') ? [['folio', '학생 포트폴리오']] : [])];
export function view(me, t, D) {
  start(me, D); const tabs = tabsOf(me); if (!tabs.some(x => x[0] === t)) t = 'map'; if (t === 'path' && me.role === 'stu') aim();
  return `<div class="page"><header class="top"><h1>취업길라잡이</h1><nav class="tabs" aria-label="취업길라잡이 화면">${tabs.map(([k, n]) => `<a href="#career/${k}" ${k === t ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav></header>${t === 'club' ? '<p class="fake real">학교가 해커톤용으로 준 비교과 자료입니다. 이름과 학번은 없습니다.</p>' : D.virtual ? '<p class="fake">연습용 자료입니다. 졸업생, 회사, 비율은 모두 지어낸 것입니다.</p>' : ''}${{ map, path, port, folio, club }[t](me, D)}</div>`;
}
// 목표를 정한다. 같은 전공 안에서 바꾸면 담아 둔 것은 그대로 두고 새 길로 시작한다. 전공을 바꾸면 전공마다 따로 기억한다.
function aim() { const W = G.W; if (G.major === '전체' || !G.job || !W) return; if (W.major !== G.major) { (G.keep ??= {})[W.major] = [W, G.saved]; [G.W, G.saved] = G.keep[G.major] || [fresh(G.major), '']; G.W.job = G.job; G.W.co = G.co; } else if (W.job !== G.job || W.co !== G.co) { if (W.id) W.id = 0; W.job = G.job; W.co = G.co; } }
document.addEventListener('click', e => {
  const b = e.target.closest('button'), me = ctx?.me, D = ctx?.data; if (!b || !me || !D || !G.major) return; const d = b.dataset, W = G.W, stu = me.role === 'stu';
  if (d.major) { if (d.major !== G.major) { G.major = d.major; G.job = G.co = ''; } }
  else if (d.job) { G.job = G.job === d.job ? '' : d.job; const j = D.stats[G.major].jobs[G.job]; if (j && G.co && !j.co[0].some(x => x[0] === G.co)) G.co = ''; }
  else if (d.co) G.co = G.co === d.co ? '' : d.co;
  else if (d.clear) G[d.clear] = '';
  else if (b.id === 'follow') { if (stu) aim(); return ctx.go('career', 'path'); }
  else if (d.item && stu) { if (W.items[d.item]) delete W.items[d.item]; else { const st = D.stats[W.major], i = st.items.find(x => x.id === d.item), n = past(me.who, st, W.major).next; W.items[d.item] = i.t > n ? i.t : n; } }
  else if (b.id === 'addall' && stu) { const st = D.stats[W.major], P = past(me.who, st, W.major); let n = 0; for (const i of rows(st, rates(st, G.job, G.co).r)) if (best(i) && !P.o[i.id] && !W.items[i.id]) { W.items[i.id] = i.t > P.next ? i.t : P.next; n++; } say(n ? `${n}개를 담았습니다. 포트폴리오에서 학기를 옮길 수 있습니다` : '이미 모두 담았거나 했습니다'); }
  else if (b.id === 'more') G.more = 1;
  else if ('odel' in d) W.own.splice(+d.odel, 1);
  else if (d.prog && stu) { const n = d.prog.slice(0, 80); if (W.own.some(o => o.n === n)) return say('이미 담은 프로그램입니다'); W.own.push({ n, t: past(me.who, D.stats[W.major], W.major).next, real: 1 }); say(W.job ? '내 포트폴리오에 담았습니다' : '담았습니다. 직무를 고르면 포트폴리오에서 볼 수 있습니다'); }
  else if (d.plan) { if (+d.plan === W.id && !dirty()) return; if (dirty() && !confirm('저장하지 않은 내용이 있습니다. 다른 길을 열까요?')) return; const p = store.load().plans.find(x => x.id === +d.plan); if (p) open_(p); }
  else if (d.look) G.look = +d.look;
  else if (b.id === 'save') { try { G.W.id = store.change(s => { const v = { ...structuredClone(W), who: me.who, at: today() }, old = s.plans.find(p => p.id === W.id && p.who === me.who) || s.plans.find(p => p.who === me.who && p.major === W.major && p.job === W.job && p.co === W.co); if (old) return Object.assign(old, v, { id: old.id }).id; v.id = s.nextPlan++; v.comments = []; s.plans.push(v); return v.id; }); G.saved = snap(); say('포트폴리오를 저장했습니다'); } catch (x) { return say(x.message); } }
  else if (b.id === 'del') { if (!confirm(`「${W.job}${W.co ? ', ' + W.co : ''}」 포트폴리오를 지울까요? 되돌릴 수 없습니다.`)) return; store.change(s => { s.plans = s.plans.filter(p => !(p.id === W.id && p.who === me.who)); }); G = {}; }
  else if (b.id === 'askai' && stu) return void askAi(me, D);
  else if (b.id === 'print') return print();
  else return; ctx.draw();
});
document.addEventListener('change', e => { const x = e.target, W = G.W; if (!ctx?.me || !G.major) return; if (x.id === 'showall') G.all = x.checked; else if (x.id === 'cosel') { G.co = x.value; if (ctx.me.role === 'stu') aim(); } else if (['cu', 'cy', 'ct2'].includes(x.id)) { G.club[{ cu: 'u', cy: 'yy', ct2: 't' }[x.id]] = x.value; G.more = 0; } else if (x.dataset.mv) W.items[x.dataset.mv] = x.value; else if (x.dataset.omv) W.own[+x.dataset.omv].t = x.value; else if (x.id === 'memo') { } else return; const id = x.id; ctx.draw(); if (id) $('#' + id)?.focus({ preventScroll: true }); });
document.addEventListener('input', e => { if (e.target.id === 'memo' && G.W) { G.W.memo = e.target.value; const s = $('#save'); if (s) s.disabled = !dirty(); } });
document.addEventListener('submit', e => { const f = e.target, me = ctx?.me; if (!me || !['ownf', 'pf', 'cf'].includes(f.id)) return; e.preventDefault();
  if (f.id === 'ownf') { const n = $('#own').value.trim(); if (!n) return; G.W.own.push({ n, t: $('#ownt').value }); ctx.draw(); $('#own')?.focus({ preventScroll: true }); }
  else if (f.id === 'cf') { const x = $('#ct').value.trim(); if (!x) return; try { store.change(s => { const p = s.plans.find(p => p.id === +f.dataset.id); if (!p) throw new Error('학생이 지운 포트폴리오입니다'); p.comments.push({ w: me.name + (me.role === 'admin' ? '' : ' 교수'), t: today(), x }); }); } catch (y) { return say(y.message); } ctx.draw(); say('의견을 남겼습니다'); }
  else { G.pq = $('#pq').value; ctx.draw(); $('#pq')?.focus({ preventScroll: true }); } });
