import { $, E, PLANE, say, pop } from './ui.js';
import * as store from './store.js';
import { PEOPLE, TEAMS, byId } from './people.js';
import * as absence from './absence.js';
import * as career from './career.js';
import * as admin from './admin.js';
const { U } = globalThis.RULES;
const MENU = { absence: ['결석결시신고', absence], career: ['취업길라잡이', career], admin: ['관리', admin] };
let me = byId(store.session.get()), side = 'stu', dept = Object.keys(U)[0], data = null, fail = '', news = 0;

const route = () => { const [m, t] = location.hash.slice(1).split('/'); return { m: MENU[m] && (m !== 'admin' || me?.role === 'admin') ? m : 'absence', t: t || '' }; };
export const go = (m, t = '') => { const h = '#' + m + (t ? '/' + t : ''); if (location.hash === h) draw(); else location.hash = h; };

function login(err = '') {
  document.title = '로그인 - 종이비행기';
  const kids = k => PEOPLE.filter(p => p.role === 'stu' && p.unit === k), list = side === 'stu' ? [[`${U[dept].n} 연습용 학생 ${kids(dept).length}명`, kids(dept)]] : TEAMS;
  const depts = side !== 'stu' ? '' : `<div class="pickrow" role="group" aria-label="학과 고르기">${Object.entries(U).map(([k, u]) => { const n = kids(k).reduce((a, p) => a + absence.count(p), 0); return `<button type="button" data-dept="${k}" aria-pressed="${k === dept}">${u.n}${n ? ` <em>소식 ${n}건</em>` : ''}</button>`; }).join('')}</div>`;
  $('#app').innerHTML = `<main class="login">
<div class="sky" aria-hidden="true"><svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice"><path class="trail" d="M-20 730C130 700 90 560 210 540s120 90 60 100-70-120 40-190 130-190 190-250"/><g transform="translate(486 168) scale(3.1)"><path d="M2 15 30 3 21 29 14 19z" fill="#fff"/><path d="M14 19 30 3 12 17v9z" fill="#9cc9b1"/></g></svg></div>
<div class="gate"><h1>종이비행기</h1><p class="lead">결시신고는 단계마다 보이고, 취업은 선배가 간 길을 보며 준비합니다.</p>
<div class="tabs" role="tablist">${[['stu', '학생'], ['staff', '교직원']].map(([k, n]) => `<button type="button" role="tab" aria-selected="${side === k}" data-side="${k}">${n}</button>`).join('')}</div>
<form id="lf"><label class="f">${side === 'stu' ? '학번' : '교번 또는 직번'}<input id="uid" name="uid" autocomplete="off" required placeholder="${side === 'stu' ? '예: 20990001' : '예: P101'}"></label>
<label class="f">비밀번호<input id="upw" name="upw" type="password" autocomplete="off" required></label><p class="bad" role="alert" ${err ? '' : 'hidden'}>${E(err)}</p><button class="go big">로그인</button></form>
<p class="s">연습용 비밀번호는 모두 <b>${store.PASSWORD}</b>입니다. 실제 학번과 UWINS 비밀번호는 넣지 마세요. 신고는 이 브라우저에만 저장되므로, 신고와 승인을 같은 컴퓨터의 같은 브라우저, 같은 주소에서 해야 이어집니다.</p>
<div class="quick"><h2>계정을 누르면 바로 들어갑니다</h2>${depts}${list.map(([k, l]) => `<h3>${k}</h3><ul>${l.map(p => `<li><button type="button" data-in="${p.id}"><b>${E(p.name)}</b><small>${p.id}${(n => n ? ` <em>${p.role === 'stu' ? '소식' : '할 일'} ${n}건</em>` : '')(absence.count(p))}</small><span>${E(p.desc)}</span></button></li>`).join('')}</ul>`).join('')}</div>
<p class="s foot">울산대학교 AI 해커톤 8조가 만든 시제품입니다. 학교 공식 사이트가 아니며 사람과 자료는 모두 가상입니다.</p></div></main>`;
}
function draw() {
  if (!me) return login();
  const { m, t } = route(), n = absence.count(me), mod = MENU[m][1];
  news = absence.unread(me).length; document.title = (news ? `(${absence.news(me)[0]} ${news}) ` : '') + MENU[m][0] + ' - 종이비행기';
  const keep = $('#main')?.dataset.at === m + '/' + t ? scrollY : 0, wide = document.body.classList.contains('slim');
  let body; try { body = m !== 'absence' && !data ? `<div class="page"><p class="empty">${E(fail || '취업 자료를 불러오는 중입니다.')}</p></div>` : mod.view(me, t, data); } catch (e) { console.error(e); body = '<div class="page"><p class="empty">화면을 그리지 못했습니다. 새로 고쳐 주세요.</p></div>'; }
  $('#app').innerHTML = `<div class="shell"><nav class="side" aria-label="메뉴"><a class="logo" href="#absence">${PLANE}<span>종이비행기</span></a>
<ul>${Object.entries(MENU).filter(([k]) => k !== 'admin' || me.role === 'admin').map(([k, [nm]]) => `<li><a href="#${k}" ${k === m ? 'aria-current="page"' : ''} title="${nm}"><i>${ICON[k]}</i><span>${nm}</span>${k === 'absence' && n ? `<b aria-label="처리할 일 ${n}건">${n}</b>` : ''}</a></li>`).join('')}</ul>
<div class="who"><p><b>${E(me.name)}</b><br><small>${E(me.desc)}</small></p><button type="button" id="slim" aria-pressed="${wide}"><i>${ICON.slim}</i><span>메뉴 접기</span></button><button type="button" id="out"><i>${ICON.out}</i><span>로그아웃</span></button></div></nav>
<main id="main" data-at="${m}/${t}">${absence.banner(me)}${body}<footer>AI 해커톤 8조 시제품입니다. 학교 공식 사이트가 아니며 사람과 신고는 모두 가상입니다.${data ? ` 취업 자료: ${E(data.src)}.` : ''} 신고와 계획은 이 브라우저에만 저장됩니다.</footer></main></div>`;
  mod.after?.(me, t, data); scrollTo(0, keep);
}
const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = { absence: I('<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5"/>'), career: I('<path d="M3 20c4 0 4-7 8-7s3 3 6 0 1-7 4-9M17 4h4v4"/>'), admin: I('<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>'), slim: I('<path d="M4 4v16M20 12H9M13 8l-4 4 4 4"/>'), out: I('<path d="M10 4H5v16h5M9 12h11M16 8l4 4-4 4"/>') };

function enter(p) { me = p; store.session.set(p.id); absence.enter?.(p); career.enter?.(p); go(p.role === 'admin' ? 'admin' : 'absence'); }
document.addEventListener('submit', e => { if (e.target.id !== 'lf') return; e.preventDefault(); const p = byId($('#uid').value), ok = $('#upw').value === store.PASSWORD, id = $('#uid').value;
  if (!p || !ok) { login(!p ? '없는 번호입니다. 아래 계정에서 골라 주세요.' : '비밀번호가 다릅니다. 연습용 비밀번호를 확인해 주세요.'); $('#uid').value = id; $(p ? '#upw' : '#uid').focus(); return; }
  if ((p.role === 'stu') !== (side === 'stu')) { login(p.role === 'stu' ? '학생 번호입니다. 「학생」에서 로그인해 주세요.' : '교직원 번호입니다. 「교직원」에서 로그인해 주세요.'); return; } enter(p); });
document.addEventListener('click', e => { const b = e.target.closest('button,a'); if (!b) return;
  if (b.dataset.side) { side = b.dataset.side; login(); $(`[data-side=${side}]`).focus(); } else if (b.dataset.dept) { dept = b.dataset.dept; const y = scrollY; login(); scrollTo(0, y); $(`[data-dept=${dept}]`).focus({ preventScroll: true }); } else if (b.dataset.in) enter(byId(b.dataset.in));
  else if (b.id === 'out') { if (career.dirty?.() && !confirm('저장하지 않은 계획이 있습니다. 로그아웃할까요?')) return; me = null; store.session.set(null); history.replaceState(null, '', location.pathname + location.search); login(); scrollTo(0, 0); }
  else if (b.id === 'slim') { document.body.classList.toggle('slim'); b.setAttribute('aria-pressed', document.body.classList.contains('slim')); } });
const ctx = { get me() { return me; }, get data() { return data; }, get tab() { return route().t; }, draw, go, say };
absence.init(ctx); career.init(ctx); admin.init(ctx);
addEventListener('hashchange', () => { draw(); scrollTo(0, 0); }); store.watch(() => { if (!me) return; const was = news; draw(); if (news > was) say(absence.news(me)[1]); });
store.stale(() => pop('예전 화면이 열린 탭이 있습니다', ['그 탭에서 낸 신고는 이 화면에 나오지 않습니다.', '그 탭을 새로고침한 뒤 다시 신고해 주세요.']));
store.fresh(() => { const b = document.createElement('div'); b.id = 'fresh'; b.setAttribute('role', 'status'); b.innerHTML = '<span>새 화면이 올라왔습니다. 새로고침해야 신고와 승인이 이어집니다.</span><button type="button">새로고침</button>'; b.querySelector('button').onclick = () => location.reload(); document.body.prepend(b); });
addEventListener('beforeunload', e => { if (career.dirty?.()) e.preventDefault(); });
draw(); store.open().then(d => { data = d; }, e => { fail = '취업 자료를 불러오지 못했습니다. ' + e.message; }).then(() => me && draw());
