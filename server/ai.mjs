// 학교 AI에게 포트폴리오 설명을 부탁한다. 비율은 이 프로그램이 계산하고 AI는 문장만 쓴다.
// AI 글에 계산에 없는 숫자나 취업을 단정하는 말이 있으면 버리고 한 번 더 받는다. 이름, 학번, 직접 적은 할 일과 메모는 보내지 않는다.
const TERMS = [1, 2, 3, 4].flatMap(y => [y + '-1', y + '-2']), tn = t => t.replace('-', '학년 ') + '학기', KIND = { c: '교과', a: '비교과', k: '자격증' };
const base = () => (process.env.HACKATHON_API_URL || '').trim().replace(/\/+$/, '');
export const ready = () => /^https:\/\/[\w.-]+\.ulsan\.ac\.kr(:\d+)?\//.test(base() + '/') && !!process.env.HACKATHON_API_KEY;

// 화면이 보낸 값 가운데 자료에 있는 것만 쓴다.
export function facts(D, q) {
  const st = D.majors.includes(q?.major) && D.stats[q.major], j = st && Object.hasOwn(st.jobs, q.job) && st.jobs[q.job]; if (!j || !Array.isArray(q.have) || typeof q.plan !== 'object' || !q.plan || !TERMS.includes(q.next)) return null;
  const co = q.co && Object.hasOwn(st.cos, q.co) ? q.co : '', cr = co && j.cr?.[co], r = cr || j.r, n = cr ? j.co[0].find(x => x[0] === co)?.[1] : j.n;
  const all = st.items.map((i, x) => ({ ...i, r: r[x], b: st.base[x] })).filter(i => !/필수|기초/.test(i.kind)), key = all.filter(i => i.r - i.b >= 10).sort((a, b) => (b.r - b.b) - (a.r - a.b));
  const done = key.filter(i => q.have.includes(i.id)), plan = key.filter(i => !done.includes(i) && TERMS.includes(q.plan[i.id])), rest = key.filter(i => !done.includes(i) && !plan.includes(i));
  const line = i => `${i.name}(${KIND[i.k]}): 이 길로 간 선배 ${i.r}%, ${q.major} 전체 졸업생 ${i.b}%`;
  return { text: [`전공: ${q.major}`, `목표 직무: ${q.job}`, `목표 취업처: ${co || '아직 고르지 않음'}`, `다음에 다닐 학기: ${tn(q.next)}`,
    `비교한 선배: ${cr ? `${co}에 ${q.job} 직무로 간` : `${q.job} 직무로 간`} ${n}명${co && !cr ? `(${co}에 간 선배가 적어 직무 전체와 비교함)` : ''}`,
    `이 길로 간 선배가 전체 졸업생보다 눈에 띄게 많이 한 항목: 모두 ${key.length}가지. 이미 한 것 ${done.length}가지, 계획에 넣은 것 ${plan.length}가지, 남은 것 ${rest.length}가지`,
    `이 학생이 이미 한 것: ${done.slice(0, 4).map(line).join(' / ') || '없음'}`,
    `이 학생이 계획에 넣은 것: ${plan.slice(0, 4).map(i => `${line(i)}, ${tn(q.plan[i.id])}`).join(' / ') || '없음'}`,
    `남은 것 중 차이가 큰 것: ${rest.slice(0, 3).map(line).join(' / ') || '없음'}`,
    ...(n < 15 ? [`꼭 알릴 점: 비교한 선배가 ${n}명뿐이라 가볍게 참고해야 함`] : [])].join('\n') };
}
const RULE = `너는 대학생의 진로 준비를 돕는 안내자다. 아래 [계산 결과]만 근거로 학생에게 직접 말하듯 설명한다.
- 한국어 존댓말로 3~4문장, 한 문단. 제목, 목록, 굵은 글씨, 이모지, 인사말은 쓰지 않는다.
- 지금까지 한 것, 계획에 넣은 것, 다음에 살펴볼 것 순서로 쓴다.
- 숫자는 [계산 결과]에 있는 것만 그대로 쓰고 새로 계산하지 않는다. 비율은 두 개까지만 쓴다.
- [계산 결과]에 없는 과목, 자격증, 활동, 회사는 말하지 않는다. 과목의 내용이나 쓰임새를 짐작해 설명하지 않는다.
- 선배가 많이 했다는 사실일 뿐이다. 취업에 유리하다, 도움이 된다, 필수다, 중요하다, 핵심이다, 부족하다, 합격한다고 말하지 않는다.
- '꼭 알릴 점'이 있으면 반드시 알리고, 없으면 인원이 적다는 말을 하지 않는다.`;
export function problem(t, f) {
  if (!t || t.length < 40 || t.length > 700) return '길이';
  if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(t)) return '한글 아닌 글자';
  const nums = s => s.match(/\d+(?:\.\d+)?/g) || [], allow = new Set(nums(f.text)), extra = nums(t).filter(n => !allow.has(n)); if (extra.length) return '계산에 없는 숫자 ' + extra.join(',');
  const claim = t.match(/유리|합격|보장|필수적|매우 중요|핵심|부족|선배(?:가|는) 없|취업률|도움이 (?:되|됩|될|된)|(?:꼭|반드시)[^.]{0,20}(?:야 합|야 해|하세요|하십)/); return claim ? '단정 표현 ' + claim[0] : '';
}
async function chat(messages) {
  let r; try { r = await fetch(base() + '/chat/completions', { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(40000), headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.HACKATHON_API_KEY }, body: JSON.stringify({ model: process.env.HACKATHON_MODEL || 'qwen3.8-flash-next', max_tokens: 1500, temperature: .3, messages }) }); }
  catch { throw new Error('학교 AI에 연결하지 못했습니다'); }
  if (!r.ok) throw new Error('학교 AI 응답 ' + r.status); return ((await r.json()).choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').replace(/\*\*/g, '').trim();
}
export async function explain(f, talk = chat) {
  const m = [{ role: 'system', content: RULE }, { role: 'user', content: '[계산 결과]\n' + f.text }];
  for (let i = 0; i < 2; i++) { const t = await talk(m), p = problem(t, f); if (!p) return t; console.log('AI 글을 버림:', p); m.push({ role: 'assistant', content: t }, { role: 'user', content: `규칙에 어긋났다(${p}). 규칙을 지켜 처음부터 다시 써라.` }); }
  throw new Error('규칙에 맞는 글을 받지 못했습니다. 다시 눌러 주세요');
}
