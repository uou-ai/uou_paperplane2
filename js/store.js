// 저장과 자료를 한 곳에 모은다. 화면은 이 파일의 함수만 부른다.
// 지금은 이 브라우저(localStorage)에 저장한다. 같은 브라우저의 다른 탭에는 바로 반영된다.
// 공용 저장소를 붙일 때는 read/write 두 함수만 바꾸면 된다.
const KEY = 'uou-paperplane2-v1', { seed, ST } = globalThis.RULES;
export const PASSWORD = '1234'; // 연습용 공통 비밀번호. 자료를 지키는 장치가 아니다.

const first = () => { const s = seed(); return { v: 1, apps: s.apps, next: s.next, plans: [], nextPlan: 1 }; };
const good = d => d?.v === 1 && Array.isArray(d.apps) && Array.isArray(d.plans) && d.apps.every(a => ST[a.who] && Array.isArray(a.cs));
let mem = null;
// 예전에 '학장실'로 저장된 기록을 '단과대학'으로 읽는다.
const renew = d => { for (const a of d.apps) for (const x of [...(a.log || []), a.hold]) if (x?.w === '학장실') x.w = '단과대학'; return d; };
const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (good(d)) return renew(d); } catch { } return mem || first(); };
const write = d => { mem = d; try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; } };

export const load = () => read();
// 최신 내용을 다시 읽어 고친 뒤 저장한다. fn이 오류를 내면 아무것도 저장하지 않는다.
export function change(fn) { const d = structuredClone(read()), r = fn(d); if (!write(d)) throw new Error('이 브라우저에 저장할 수 없습니다. 비공개 창이면 일반 창에서 열어 주세요'); return r; }
export const reset = () => write(first());
export const watch = fn => addEventListener('storage', e => { if (e.key === KEY || e.key === null) fn(); });

// 로그인은 탭마다 따로 둔다. 탭 두 개로 학생과 교수를 함께 띄울 수 있다.
export const session = { get: () => { try { return sessionStorage.getItem(KEY + '-me'); } catch { return null; } }, set: v => { try { v ? sessionStorage.setItem(KEY + '-me', v) : sessionStorage.removeItem(KEY + '-me'); } catch { } } };

// 자료: 노트북 서버(npm start)로 열면 학교 API를 쓰고, GitHub 주소에서는 연습용 가상 자료만 쓴다.
const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export let server = null;
const json = async u => { const r = await fetch(u); const j = await r.json().catch(() => null); if (!r.ok || !j) throw new Error(j?.error || '자료를 불러오지 못했습니다'); return j; };
export async function open() {
  if (local) try { server = await json('api/info'); } catch { server = null; }
  if (server?.career) try { return await json('api/career'); } catch { }
  return json('data/career.json');
}
// 학교 비교과를 학부별 인원으로 묶어 둔 파일(npm run programs). GitHub 주소에서도 쓴다.
let book = null;
export const clubs = () => book ??= json('data/programs.json').catch(e => { book = null; throw e; });
export const programs = yy => json('api/programs?yy=' + yy);
export const attendance = no => json('api/attendance?no=' + encodeURIComponent(no));
// 학교 AI의 포트폴리오 설명. 전공, 직무, 취업처, 학기, 고른 항목만 보낸다.
export async function explain(v) { const r = await fetch('api/explain', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) }), j = await r.json().catch(() => null); if (!r.ok || !j?.text) throw new Error(j?.error || 'AI 설명을 받지 못했습니다'); return j.text; }
