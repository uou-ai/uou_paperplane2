// 화면 조각과 그래프. 그래프는 모두 HTML/SVG이고 마우스를 올리거나 키보드로 옮기면 값을 보여 준다.
export const $ = s => document.querySelector(s);
export const E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const N = n => Number(n).toLocaleString('ko-KR');
export const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
let tm; export const say = t => { const m = $('#msg'); m.textContent = t; m.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => m.classList.remove('on'), 3200); };
// 가운데에 뜨는 알림창. 신고와 승인처럼 꼭 알아야 할 결과에 쓴다. 「확인」이나 Enter, Esc로 닫는다.
export function pop(title, lines = []) {
  $('#pop')?.remove(); const d = document.createElement('dialog'); d.id = 'pop'; d.setAttribute('aria-labelledby', 'popt');
  d.innerHTML = `<form method="dialog"><h2 id="popt">${E(title)}</h2>${lines.filter(Boolean).map(t => `<p>${E(t)}</p>`).join('')}<button class="go" autofocus>확인</button></form>`;
  d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
}
export const PLANE = '<svg class="plane" viewBox="0 0 32 32" aria-hidden="true"><path d="M2 15 30 3 21 29 14 19z" fill="currentColor"/><path d="M14 19 30 3 12 17v9z" fill="currentColor" opacity=".55"/></svg>';

export const table = (cap, head, rows) => `<details class="tbl"><summary>표로 보기</summary><table class="t"><caption>${E(cap)}</caption><thead><tr>${head.map(h => `<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="num"' : ''}>${E(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`;
const hidden = h => h ? `<p class="s">5명 미만이라 숨긴 인원 ${N(h)}명은 빼고 그렸습니다.</p>` : '';
export const box = (title, body, cls = '', note = '') => `<section class="box ${cls}"><h3>${title}</h3>${note ? `<p class="s">${note}</p>` : ''}${body}</section>`;

// 가로 막대. pick을 주면 막대를 눌러 고를 수 있다.
export function bars(part, total, { pick = '', on = '', max = 99, unit = '명', cap = '' } = {}) {
  const [l, hid] = part || [[]]; if (!l.length) return '<p class="empty">5명 이상 모인 항목이 없어 보여 줄 수 없습니다.</p>';
  const none = total - (hid || 0) - l.reduce((a, x) => a + x[1], 0), top = l[0][1], show = l.slice(0, max), more = l.length - show.length;
  return `<ul class="bars">${show.map(([n, v]) => { const inner = `<span class="bn">${E(n)}</span><span class="bt"><i style="width:${Math.max(1, v / top * 100)}%"></i></span><span class="bv">${N(v)}${unit}</span>`, tip = `${n}: ${N(v)}${unit} (${pct(v, total)}%)`;
    return `<li>${pick ? `<button type="button" class="bar" data-${pick}="${E(n)}" aria-pressed="${n === on}" data-tip="${E(tip)}">${inner}</button>` : `<div class="bar" tabindex="0" data-tip="${E(tip)}">${inner}</div>`}</li>`; }).join('')}</ul>${more > 0 ? `<p class="s">그 밖에 ${more}곳은 표에서 볼 수 있습니다.</p>` : ''}${none > 0 ? `<p class="s">미정이거나 기록이 없는 ${N(none)}${unit}은 뺐습니다.</p>` : ''}${hidden(hid)}${table(cap, ['이름', '인원', '비율'], l.map(([n, v]) => [n, N(v), pct(v, total) + '%']))}`;
}
// 원 그래프. colors는 이름마다 정해진 색이라 조건을 바꿔도 같은 업종은 같은 색이다.
export function donut(part, colors, { cap = '', mid = '' } = {}) {
  const [l, hid] = part || [[]], sum = l.reduce((a, x) => a + x[1], 0); if (!sum) return '<p class="empty">취업처 업종이 없는 진로입니다.</p>';
  let at = 0; const R = 62, L = 2 * Math.PI * R, gap = l.length > 1 ? 2.5 : 0, col = n => colors[n] || '#8a9299';
  return `<div class="donut"><svg viewBox="0 0 170 170" role="img" aria-label="${E(cap)}">${l.map(([n, v]) => { const len = v / sum * L, s = `<circle cx="85" cy="85" r="${R}" fill="none" stroke="${col(n)}" stroke-width="28" stroke-dasharray="${Math.max(.8, len - gap)} ${L}" stroke-dashoffset="${-at}" transform="rotate(-90 85 85)" tabindex="0" data-tip="${E(`${n}: ${N(v)}명 (${pct(v, sum)}%)`)}"/>`; at += len; return s; }).join('')}<text x="85" y="82" class="dn">${N(sum)}명</text><text x="85" y="101" class="ds">${E(mid)}</text></svg><ul class="lg">${l.map(([n, v]) => `<li><i style="background:${col(n)}"></i>${E(n)}<b>${pct(v, sum)}%</b></li>`).join('')}</ul></div>${hidden(hid)}${table(cap, ['업종', '인원', '비율'], l.map(([n, v]) => [n, N(v), pct(v, sum) + '%']))}`;
}
export function columns(part, { cap = '', unit = '명' } = {}) {
  const l = [...(part?.[0] || [])].sort((a, b) => a[0] < b[0] ? -1 : 1); if (!l.length) return '<p class="empty">5명 이상 모인 항목이 없어 보여 줄 수 없습니다.</p>'; const top = Math.max(...l.map(x => x[1]));
  return `<div class="cols">${l.map(([n, v]) => `<div tabindex="0" data-tip="${E(`${n}: ${N(v)}${unit}`)}"><b>${N(v)}</b><i style="height:${Math.max(2, v / top * 110)}px"></i><span>${E(n)}</span></div>`).join('')}</div>${hidden(part[1])}${table(cap, ['구분', '인원'], l.map(([n, v]) => [n, N(v)]))}`;
}

const tip = $('#tip'); let cur = null;
const show = (el, x, y) => { cur = el; tip.textContent = el.dataset.tip; tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px'; tip.style.top = (y - h - 14 < 6 ? y + 18 : y - h - 14) + 'px'; };
const hide = () => { cur = null; tip.hidden = true; };
document.addEventListener('pointermove', e => { const el = e.target.closest?.('[data-tip]'); el ? show(el, e.clientX, e.clientY) : cur && hide(); });
document.addEventListener('focusin', e => { const el = e.target.closest?.('[data-tip]'); if (el?.matches(':focus-visible')) { const r = el.getBoundingClientRect(); show(el, r.left + r.width / 2, r.top); } });
document.addEventListener('focusout', hide); addEventListener('scroll', hide, true);
