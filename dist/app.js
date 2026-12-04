'use strict';
/* =========================================================
   Pair Studio — 페어틀 메이커
   데이터(state) → 미리보기 카드 렌더 / 편집창 렌더
   ========================================================= */

const STORE_KEY = 'pair-studio:v2';
const CARD_W = 1920;
const CARD_H = 1080;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const img = () => ({ src: '', x: 0, y: 0, s: 1 });

/* ---------- 기본 내용 (예시) ---------- */
function defaults() {
  return {
    theme: 'cream',
    accent: '#ff3ea5',
    bg: { img: img(), blur: 28, dim: 35 },
    main: {
      img: img(),
      pairName: '자정의 시간',
      pairEn: 'Midnight Hour',
      tagline: '한 사람이 된 이데아에게, 당신을 사랑하게 된 피그말리온으로부터.',
      dialogue: '제 옆을 떠나지 말아주세요. / 예.',
      anniv: '2026.01.11',
      dday: '',
    },
    a: { img: img(), name: '이자헌', role: '백일몽주식회사 현장탐사팀 D조 조장', birth: '01.02' },
    b: { img: img(), name: '정희솔', role: '현장탐사팀 D조 대리 · 비공식적 어둠', birth: '05.13' },
    music: { img: img(), title: 'About You', artist: 'The 1975', length: '05:26' },
    media: { img: img(), label: 'Media', caption: 'ALL BECAUSE OF YOU.' },
    keywords: ['#자정의시간', '#백일몽', '#파각', '#이데아', '#현상', '#갈라테이아', '#피그말리온', '#ProfileShot', '#SilhouetteShot'],
    meta: { studio: 'Pair Studio', page: '01', sideText: 'pair-signal.vercel.app', madeBy: '@your_id', illust: '@illustrator', credit: 'your name' },
  };
}

const THEMES = [
  { id: 'cream', name: '크림 핑크', c: '#f3eee8' },
  { id: 'lilac', name: '라일락', c: '#e9e4f1' },
  { id: 'midnight', name: '미드나잇', c: '#1d1c30' },
  { id: 'mono', name: '모노', c: '#ebebea' },
];
const ACCENTS = ['#ff3ea5', '#ff6a3d', '#ffc531', '#2ec27e', '#3d8bff', '#8b5cf6', '#1e1a19'];

/* ---------- state ---------- */
function deepMerge(base, over) {
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (base && typeof base === 'object') {
    const out = { ...base };
    if (over && typeof over === 'object') for (const k of Object.keys(over)) out[k] = k in base ? deepMerge(base[k], over[k]) : over[k];
    return out;
  }
  return over === undefined ? base : over;
}
function loadLocal() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? deepMerge(defaults(), JSON.parse(raw)) : null;
  } catch { return null; }
}
let state = loadLocal() || defaults();

const get = (p, o = state) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
function set(p, v) {
  const ks = p.split('.');
  let o = state;
  for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]];
  o[ks[ks.length - 1]] = v;
}

let saveTimer, warnedQuota = false;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    catch {
      if (!warnedQuota) { toast('이미지가 커서 자동 저장이 안 돼요. "작업 저장"으로 파일을 받아 두세요.'); warnedQuota = true; }
    }
  }, 500);
}

/* ---------- helpers ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tf = (o, boost = 1) => `translate(${o.x}%, ${o.y}%) scale(${(o.s * boost).toFixed(4)})`;
function readableOn(hex) {
  const m = /^#?([\da-f]{6})$/i.exec(hex || '');
  if (!m) return '#fff';
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? '#1b1a17' : '#ffffff';
}
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- icons ---------- */
const sv = (d, n = 18, extra = '') => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
const ICON = {
  image: (n) => sv('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>', n),
  heart: (n) => sv('<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>', n, 'fill="currentColor"'),
  star: (n) => sv('<path d="m12 2 3 6.6 7.2.7-5.4 4.9 1.6 7.1L12 17.6l-6.4 3.7 1.6-7.1L1.8 9.3 9 8.6Z"/>', n, 'fill="currentColor" stroke="none"'),
  grid: (n) => sv('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>', n),
  layers: (n) => sv('<path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>', n),
  home: (n) => sv('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>', n),
  camera: (n) => sv('<path d="M3 8a2 2 0 0 1 2-2h2l2-3h6l2 3h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><circle cx="12" cy="13" r="4"/>', n),
  bookmark: (n) => sv('<path d="M6 3h12v18l-6-4-6 4Z"/>', n),
  globe: (n) => sv('<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20a15 15 0 0 1 0-20"/>', n),
  play: (n) => sv('<path d="M7 4v16l13-8Z"/>', n, 'fill="currentColor"'),
  pause: (n) => sv('<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>', n, 'fill="currentColor" stroke="none"'),
  next: (n) => sv('<path d="M5 4v16l11-8Z"/><path d="M19 5v14"/>', n, 'fill="currentColor"'),
  prev: (n) => sv('<path d="M19 4v16L8 12Z"/><path d="M5 5v14"/>', n, 'fill="currentColor"'),
  volume: (n) => sv('<path d="M11 5 6 9H2v6h4l5 4Z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>', n),
  search: (n) => sv('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', n),
  gear: (n) => sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>', n),
  cc: (n) => sv('<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M10 10.5a2 2 0 1 0 0 3M17 10.5a2 2 0 1 0 0 3"/>', n),
  pip: (n) => sv('<rect x="2" y="4" width="20" height="16" rx="2"/><rect x="12" y="11" width="7" height="6" rx="1" fill="currentColor"/>', n),
  full: (n) => sv('<path d="M3 8V3h5M21 8V3h-5M3 16v5h5M21 16v5h-5"/>', n),
  mail: (n) => sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', n),
  clock: (n) => sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', n),
  spark: (n) => sv('<path d="M12 2v6M12 16v6M2 12h6M16 12h6M5 5l3.5 3.5M15.5 15.5 19 19M5 19l3.5-3.5M15.5 8.5 19 5"/>', n),
  send: (n) => sv('<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4Z"/>', n),
  chev: (n) => sv('<path d="m9 6 6 6-6 6"/>', n),
};

/* =========================================================
   카드 렌더
   ========================================================= */
function ph(path, cls = '', opts = {}) {
  const o = get(path);
  const has = o && o.src;
  const editable = opts.static ? '' : 'editable';
  const boost = opts.boost || 1;
  const style = has ? `transform:${tf(o, boost)};${opts.imgStyle || ''}` : '';
  return `<div class="ph ${cls} ${has ? '' : 'empty'} ${editable}" data-img="${path}" data-boost="${boost}">${
    has
      ? `<img src="${o.src}" style="${style}" alt="" draggable="false">`
      : opts.static ? '' : `<div class="ph-hint no-export"><div>${ICON.image(opts.hint === '' ? 18 : 22)}${esc(opts.hint ?? '클릭해서 업로드')}</div></div>`
  }</div>`;
}
const nl = (s) => esc(s);

function bgHTML() {
  const b = state.bg;
  if (b.img.src) {
    return `<div class="pc-bg">${ph('bg.img', '', { static: true, boost: 1 + b.blur / 250, imgStyle: `filter:blur(${b.blur}px)` })}<div class="dim" style="opacity:${b.dim / 100}"></div></div>`;
  }
  return `<div class="pc-bg"><i class="blob b1"></i><i class="blob b2"></i><i class="blob b3"></i><i class="blob b4"></i></div>`;
}

function ddayText() {
  const m = state.main;
  if (m.dday && m.dday.trim()) return m.dday;
  const p = /^(\d{4})\D(\d{1,2})\D(\d{1,2})/.exec(m.anniv || '');
  if (!p) return '';
  const kst = new Date(Date.now() + 9 * 3600e3);
  const today = Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate());
  const n = Math.round((today - Date.UTC(+p[1], +p[2] - 1, +p[3])) / 864e5);
  return n >= 0 ? `D+${n}` : `D-${-n}`;
}

const initial = (n) => (n || '').trim().charAt(0);
const STRIPES = `<svg width="40" height="28" viewBox="0 0 40 28" fill="currentColor"><path d="M10 0h8L8 28H0Z"/><path d="M21 0h8L19 28h-8Z"/><path d="M32 0h8L30 28h-8Z"/></svg>`;

function heroHTML() {
  const m = state.main, a = state.a, b = state.b, kw = state.keywords;
  const chips = [kw.slice(0, 2), kw.slice(2, 4)];
  const pos = [{ right: '40px', top: '38%' }, { right: '150px', top: '49%' }];
  return `
  <section class="pc-hero">
    ${ph('main.img', '', { hint: '메인 일러스트 업로드' })}
    <div class="shade"></div>
    ${a.name ? `<div class="ov pc-edge l">${ICON.prev(14)}${ICON.prev(14)}<span>${esc(a.name)}</span></div>` : ''}
    ${b.name ? `<div class="ov pc-edge r"><span>${esc(b.name)}</span>${ICON.next(14)}${ICON.next(14)}</div>` : ''}
    <div class="ov pc-notch"><div class="in">${ICON.heart(16)}<span>${esc(initial(a.name))} × ${esc(initial(b.name))}</span><i class="sep"></i>${ICON.star(15)}<span>${esc(m.anniv)}</span></div></div>
    ${m.pairEn ? `<div class="ov pc-giant clamp2">${esc(m.pairEn)}</div>` : ''}
    ${chips.map((c, i) => (c.length ? `<div class="ov pc-chip" style="right:${pos[i].right};top:${pos[i].top}">${c.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : '')).join('')}
    <div class="ov pc-htext">
      <h1 class="clamp1">${esc(m.pairName)}</h1>
      ${m.tagline ? `<p class="clamp2">${esc(m.tagline)}</p>` : ''}
    </div>
    <div class="ov pc-search">${ICON.search(20)}<span>${esc(m.pairName)}  ${esc(a.name)} × ${esc(b.name)}</span></div>
    <div class="ov pc-player">
      <div class="pc-progress"><div class="fill"></div><div class="knob"></div></div>
      <div class="pc-controls">${ICON.pause(22)}${ICON.next(22)}${ICON.volume(22)}<span>${esc(m.anniv)}  ·  ${esc(ddayText())}</span><span class="sp"></span>${ICON.cc(22)}${ICON.gear(22)}${ICON.pip(22)}${ICON.full(22)}</div>
    </div>
  </section>`;
}

function personHTML(c) {
  const p = state[c];
  return `<div class="pc-person">${ph(c + '.img', '', { hint: '' })}
    <div style="min-width:0"><b class="clamp1">${esc(p.name)}</b><span class="clamp1">${esc(p.role)}</span></div>
    ${p.birth ? `<span class="t">${ICON.heart(12)}${esc(p.birth)}</span>` : ''}</div>`;
}

function sideHTML() {
  const m = state.main, mu = state.music;
  return `
  <div class="pc-side">
    <section class="pc-box pc-chars">${personHTML('a')}${personHTML('b')}</section>
    <section class="pc-box pc-music">
      ${ph('music.img', '', { hint: '커버' })}
      <div style="min-width:0"><small>NOW PLAYING</small><b class="clamp1">${esc(mu.title)}</b><span class="art clamp1">${esc(mu.artist)}</span>
        <div class="pc-slider"><i></i><em></em></div>
        <div class="pc-mctl">${ICON.prev(18)}<span class="play">${ICON.play(18)}</span>${ICON.next(18)}<span class="len">${esc(mu.length)}</span></div>
      </div>
    </section>
    <section class="pc-box pc-kw"><div class="pc-box-h"><b>Current Tags</b><span>${state.keywords.length} tags</span></div>
      <div class="list">${state.keywords.map((k) => `<span>${esc(k)}</span>`).join('')}</div></section>
    <section class="pc-box pc-media">
      ${ph('media.img', '', { hint: '서브 일러스트 업로드' })}
      <div class="cap"><div><b>${esc(state.media.label)}</b><small>${esc(state.media.caption)}</small></div><span class="arr">${ICON.prev(14)}${ICON.next(14)}</span></div>
    </section>
    <section class="pc-stat"><div class="num">${esc(ddayText())}</div><div class="lbl">since ${esc(m.anniv)} — present</div><span class="ico">${ICON.heart(24)}</span></section>
  </div>`;
}

function renderCard() {
  const s = state, m = s.meta, mn = s.main;
  const card = $('#card');
  card.className = 't-' + s.theme;
  card.style.setProperty('--c-accent', s.accent);
  card.style.setProperty('--c-on-accent', readableOn(s.accent));
  card.innerHTML = `
    ${bgHTML()}
    <div class="pc-out top">
      <div class="grp"><span>${esc(m.studio)}</span><span>·</span><span>${esc(mn.pairName)}</span></div>
      <div class="grp">${m.credit ? `<span class="pill">© ${esc(m.credit)}</span>` : ''}<span class="pageno">${esc(m.page)}</span></div>
    </div>
    <div class="pc-win">
      <nav class="pc-rail">
        <div class="pc-lights"><i></i><i></i><i></i></div>
        <div class="pc-mark">${esc(initial(s.a.name))}${esc(initial(s.b.name))}</div>
        <span class="ic">${ICON.home(20)}</span>
        <span class="ic on">${ICON.star(20)}</span>
        <span class="ic">${ICON.camera(20)}</span>
        <span class="ic">${ICON.bookmark(20)}</span>
        <span class="ic">${ICON.grid(20)}</span>
        <span class="sp"></span>
        ${ph('a.img', '', { static: true })}${ph('b.img', '', { static: true })}
        <div class="pc-toggle"><span>${ICON.grid(16)}</span><span>${ICON.layers(16)}</span></div>
      </nav>
      <div class="pc-main">
        ${heroHTML()}
        <div class="pc-input">
          <div class="field"><span class="hash">#</span><span class="txt">${esc(mn.dialogue)}</span><span class="send">${ICON.send(20)}</span></div>
          <div class="ver"><i>${ICON.clock(18)}</i>${esc(mn.anniv)}</div>
        </div>
      </div>
      ${sideHTML()}
    </div>
    <div class="pc-out bot">
      <div class="grp"><div class="pc-swatches"><i style="background:var(--c-frame)"></i><i style="background:var(--c-accent)"></i><i style="background:var(--c-sw3)"></i><i style="background:var(--c-pop)"></i></div>${ICON.globe(15)}<span style="text-transform:none">${esc(m.sideText)}</span></div>
      <div class="grp"><span>Made by ${esc(m.madeBy)}</span><span>·</span><span>Illust. ${esc(m.illust)}</span><span>·</span><span>${ICON.mail(14)} Save for later</span></div>
    </div>`;
  fit();
}

let renderQueued = false;
function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => { renderQueued = false; renderCard(); });
}

function applyTransform(path) {
  const o = get(path);
  $$(`[data-img="${path}"]`).forEach((el) => {
    const im = el.querySelector('img');
    if (im) im.style.transform = tf(o, +el.dataset.boost || 1);
  });
  // 편집창 슬라이더 동기화
  for (const k of ['x', 'y', 's']) {
    const inp = $(`#editorBody input[data-p="${path}.${k}"]`);
    if (inp && document.activeElement !== inp) {
      inp.value = o[k];
      const out = inp.parentElement.querySelector('output');
      if (out) out.textContent = fmtSlider(k, o[k]);
    }
  }
}
const fmtSlider = (k, v) => (k === 's' ? `${Math.round(v * 100)}%` : `${Math.round(v)}`);

/* =========================================================
   편집창
   ========================================================= */
const charFields = (c) => [
  { t: 'image', p: `${c}.img`, label: '캐릭터 이미지', help: '얼굴이 보이게 확대해 두면 좋아요' },
  { t: 'row', items: [{ t: 'text', p: `${c}.name`, label: '이름' }, { t: 'text', p: `${c}.birth`, label: '생일', help: '예: 03.21' }] },
  { t: 'text', p: `${c}.role`, label: '한 줄 설명' },
];

const SECTIONS = [
  { id: 'main', title: '메인', fields: [
    { t: 'image', p: 'main.img', label: '메인 일러스트' },
    { t: 'row', items: [{ t: 'text', p: 'main.pairName', label: '페어명' }, { t: 'text', p: 'main.pairEn', label: '영문 제목 (큰 글씨)' }] },
    { t: 'text', p: 'main.tagline', label: '한 줄 소개' },
    { t: 'text', p: 'main.dialogue', label: '대표 대사', help: '아래 입력창 모양 칸에 들어가요' },
    { t: 'row', items: [{ t: 'text', p: 'main.anniv', label: '기념일' }, { t: 'text', p: 'main.dday', label: 'D-day', help: '비워 두면 기념일로 자동 계산' }] },
  ] },
  { id: 'a', title: '캐릭터 A', fields: charFields('a') },
  { id: 'b', title: '캐릭터 B', fields: charFields('b') },
  { id: 'music', title: '노래', fields: [
    { t: 'image', p: 'music.img', label: '앨범 커버' },
    { t: 'row', items: [{ t: 'text', p: 'music.title', label: '곡 제목' }, { t: 'text', p: 'music.artist', label: '아티스트' }] },
    { t: 'text', p: 'music.length', label: '곡 길이' },
  ] },
  { id: 'media', title: '서브 일러스트', fields: [
    { t: 'image', p: 'media.img', label: '서브 일러스트', help: '오른쪽 Media 칸에 들어가요' },
    { t: 'row', items: [{ t: 'text', p: 'media.label', label: '제목' }, { t: 'text', p: 'media.caption', label: '작은 문구' }] },
  ] },
  { id: 'kw', title: '키워드', fields: [{ t: 'tags', p: 'keywords', label: '키워드', help: '쉼표(,)로 구분 · 앞의 4개는 메인 일러스트 위에도 떠요' }] },
  { id: 'theme', title: '테마 · 배경', fields: [
    { t: 'theme' },
    { t: 'accent' },
    { t: 'image', p: 'bg.img', label: '배경 이미지', help: '비워 두면 테마 색 그라데이션이 깔려요' },
    { t: 'range', p: 'bg.blur', label: '배경 흐림', min: 0, max: 60, step: 1 },
    { t: 'range', p: 'bg.dim', label: '배경 덮기', min: 0, max: 90, step: 1 },
  ] },
  { id: 'foot', title: '크레딧', fields: [
    { t: 'row', items: [{ t: 'text', p: 'meta.madeBy', label: 'Made by' }, { t: 'text', p: 'meta.illust', label: 'Illust.' }] },
    { t: 'row', items: [{ t: 'text', p: 'meta.credit', label: '© 표시' }, { t: 'text', p: 'meta.page', label: '페이지 번호' }] },
    { t: 'row', items: [{ t: 'text', p: 'meta.studio', label: '상단 문구' }, { t: 'text', p: 'meta.sideText', label: '하단 문구' }] },
  ] },
];

const openSecs = new Set(['main']);

function fieldHTML(f) {
  const help = f.help ? `<span class="help">${esc(f.help)}</span>` : '';
  switch (f.t) {
    case 'row':
      return `<div class="row2">${f.items.map(fieldHTML).join('')}</div>`;
    case 'note':
      return `<p class="help" style="margin:0;color:var(--ui-muted);font-size:12px">${esc(f.text)}</p>`;
    case 'text':
      return `<div class="f"><label>${esc(f.label)}</label><input type="text" data-p="${f.p}" value="${esc(get(f.p))}">${help}</div>`;
    case 'ta':
      return `<div class="f"><label>${esc(f.label)}</label><textarea data-p="${f.p}" rows="3">${esc(get(f.p))}</textarea>${help}</div>`;
    case 'check':
      return `<label class="check"><input type="checkbox" data-p="${f.p}" data-k="bool" ${get(f.p) ? 'checked' : ''}>${esc(f.label)}</label>`;
    case 'range':
      return `<div class="f"><label>${esc(f.label)}</label><div class="slider" style="grid-template-columns:1fr 44px"><input type="range" min="${f.min}" max="${f.max}" step="${f.step}" data-p="${f.p}" data-k="num" value="${get(f.p)}"><output>${get(f.p)}</output></div></div>`;
    case 'tags':
      return `<div class="f"><label>${esc(f.label)}</label><input type="text" data-p="${f.p}" data-k="tags" value="${esc(get(f.p).join(', '))}">${help}</div>`;
    case 'lines':
      return `<div class="f"><label>${esc(f.label)}</label><textarea data-p="${f.p}" data-k="lines" rows="5">${esc(get(f.p).join('\n'))}</textarea>${help}</div>`;
    case 'image':
      return imageFieldHTML(f.p, f.label, f.help);
    case 'theme':
      return `<div class="f"><span class="f-label">테마</span><div class="seg">${THEMES.map((t) => `<button data-act="theme" data-v="${t.id}" class="${state.theme === t.id ? 'on' : ''}"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${t.c};margin-right:6px;border:1px solid #555"></span>${t.name}</button>`).join('')}</div></div>`;
    case 'accent':
      return `<div class="f"><span class="f-label">강조색</span><div class="color-row"><input type="color" data-p="accent" value="${esc(state.accent)}">${ACCENTS.map((c) => `<button class="swatch-btn ${state.accent.toLowerCase() === c ? 'on' : ''}" style="background:${c}" data-act="accent" data-v="${c}" title="${c}"></button>`).join('')}</div></div>`;
    case 'kv': {
      const arr = get(f.p);
      return `<div class="f"><span class="f-label">${esc(f.label)}</span><div class="list">${arr.map((it, i) => `
        <div class="kv"><input type="text" placeholder="${esc(f.kl)}" data-p="${f.p}.${i}.k" value="${esc(it.k)}"><textarea rows="1" placeholder="${esc(f.vl)}" data-p="${f.p}.${i}.v">${esc(it.v)}</textarea><button data-act="del" data-p="${f.p}" data-i="${i}" title="삭제">✕</button></div>`).join('')}
        <button class="add-btn" data-act="add" data-p="${f.p}" data-make="kv">+ 항목 추가</button></div></div>`;
    }
    case 'list': {
      const arr = get(f.p);
      return `<div class="list" data-list="${f.p}">${arr.map((it, i) => `
        <div class="item">
          <div class="item-head"><span>${esc(f.unit)} ${String(i + 1).padStart(2, '0')}</span>
            <button data-act="up" data-p="${f.p}" data-i="${i}" title="위로">↑</button>
            <button data-act="down" data-p="${f.p}" data-i="${i}" title="아래로">↓</button>
            <button class="del" data-act="del" data-p="${f.p}" data-i="${i}" title="삭제">✕</button>
          </div>
          ${f.item.map((sf) => {
            const p = `${f.p}.${i}.${sf.k}`;
            if (sf.image) return imageFieldHTML(p, sf.label, '', true);
            return sf.ta
              ? `<div class="f"><label>${esc(sf.label)}</label><textarea data-p="${p}" rows="3">${esc(it[sf.k])}</textarea></div>`
              : `<div class="f"><label>${esc(sf.label)}</label><input type="text" data-p="${p}" value="${esc(it[sf.k])}"></div>`;
          }).join('')}
        </div>`).join('')}
        ${!f.max || arr.length < f.max ? `<button class="add-btn" data-act="add" data-p="${f.p}">+ ${esc(f.unit)} 추가</button>` : `<p class="help" style="margin:0;font-size:11px;color:var(--ui-muted);text-align:center">최대 ${f.max}개까지 들어가요</p>`}</div>`;
    }
  }
  return '';
}

function imageFieldHTML(p, label, help, compact) {
  const o = get(p);
  const has = !!o.src;
  return `<div class="imgf">
    <div class="imgf-top">
      <div class="imgf-thumb" style="${has ? `background-image:url('${o.src}')` : ''}"></div>
      <div class="imgf-name">${esc(label)}<small>${has ? '미리보기에서 드래그 · 휠로 조정' : esc(help || '아직 이미지가 없어요')}</small></div>
      <div class="imgf-btns">
        <button class="up" data-act="upload" data-p="${p}">${has ? '변경' : '업로드'}</button>
        ${has ? `<button data-act="clear" data-p="${p}" title="이미지 삭제">✕</button>` : ''}
      </div>
    </div>
    ${has ? `
    <div class="slider"><span>좌우</span><input type="range" min="-100" max="100" step="0.5" data-p="${p}.x" data-k="num" value="${o.x}"><output>${fmtSlider('x', o.x)}</output></div>
    <div class="slider"><span>상하</span><input type="range" min="-100" max="100" step="0.5" data-p="${p}.y" data-k="num" value="${o.y}"><output>${fmtSlider('y', o.y)}</output></div>
    <div class="slider"><span>확대</span><input type="range" min="0.3" max="5" step="0.01" data-p="${p}.s" data-k="num" value="${o.s}"><output>${fmtSlider('s', o.s)}</output></div>
    <div style="text-align:right"><button class="mini" data-act="resetimg" data-p="${p}">위치 초기화</button></div>` : ''}
  </div>`;
}

function renderEditor() {
  const body = $('#editorBody');
  const ed = $('#editor');
  const scroll = ed.scrollTop;
  body.innerHTML = SECTIONS.map((s, i) => `
    <details class="sec" data-sec="${s.id}" ${openSecs.has(s.id) ? 'open' : ''}>
      <summary><span class="num">${String(i + 1).padStart(2, '0')}</span><span class="ttl">${esc(s.title)}</span><span class="chev">${ICON.chev(16)}</span></summary>
      <div class="sec-body">${s.fields.map(fieldHTML).join('')}</div>
    </details>`).join('');
  ed.scrollTop = scroll;
}

/* ---------- 편집창 이벤트 ---------- */
function onEditorInput(e) {
  const el = e.target;
  const p = el.dataset.p;
  if (!p) return;
  let v;
  switch (el.dataset.k) {
    case 'bool': v = el.checked; break;
    case 'num': v = parseFloat(el.value); break;
    case 'tags': v = el.value.split(',').map((s) => s.trim()).filter(Boolean); break;
    case 'lines': v = el.value.split('\n').map((s) => s.trim()).filter(Boolean); break;
    default: v = el.value;
  }
  set(p, v);
  const out = el.parentElement.querySelector('output');
  const m = /^(.*)\.(x|y|s)$/.exec(p);
  if (m && get(m[1])?.src !== undefined) {
    if (out) out.textContent = fmtSlider(m[2], v);
    applyTransform(m[1]);
  } else {
    if (out) out.textContent = v;
    if (p === 'accent') $$('.swatch-btn').forEach((b) => b.classList.toggle('on', b.dataset.v === v.toLowerCase()));
    scheduleRender();
  }
  save();
}

function makeFor(p) {
  for (const s of SECTIONS) for (const f of s.fields) if (f.t === 'list' && f.p === p) return f.make();
  return { k: '', v: '' };
}

function onEditorClick(e) {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const { act, p } = b.dataset;
  const i = +b.dataset.i;
  switch (act) {
    case 'theme': state.theme = b.dataset.v; break;
    case 'accent': state.accent = b.dataset.v; break;
    case 'upload': pickImage(p); return;
    case 'clear': set(p, img()); break;
    case 'resetimg': { const o = get(p); o.x = 0; o.y = 0; o.s = 1; applyTransform(p); save(); return; }
    case 'add': get(p).push(makeFor(p)); break;
    case 'del': get(p).splice(i, 1); break;
    case 'up': { const a = get(p); if (i > 0) [a[i - 1], a[i]] = [a[i], a[i - 1]]; break; }
    case 'down': { const a = get(p); if (i < a.length - 1) [a[i + 1], a[i]] = [a[i], a[i + 1]]; break; }
    default: return;
  }
  renderEditor();
  renderCard();
  save();
}

/* ---------- 이미지 업로드 ---------- */
let pendingImgPath = null;
function pickImage(path) {
  pendingImgPath = path;
  const fi = $('#fileInput');
  fi.value = '';
  fi.click();
}
function readImage(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = reject;
    fr.onload = () => {
      const im = new Image();
      im.onerror = reject;
      im.onload = () => {
        const max = 2600;
        const r = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
        if (r === 1 && file.size < 2.5e6) return resolve(fr.result);
        const c = document.createElement('canvas');
        c.width = Math.round(im.naturalWidth * r);
        c.height = Math.round(im.naturalHeight * r);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        let out = c.toDataURL('image/webp', 0.92);
        if (!out.startsWith('data:image/webp')) out = c.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.92);
        resolve(out);
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
async function onFile(e) {
  const file = e.target.files[0];
  if (!file || !pendingImgPath) return;
  try {
    const src = await readImage(file);
    set(pendingImgPath, { src, x: 0, y: 0, s: 1 });
    renderEditor();
    renderCard();
    save();
  } catch {
    toast('이미지를 읽지 못했어요. 다른 파일로 시도해 주세요.');
  }
  pendingImgPath = null;
}

/* ---------- 미리보기에서 드래그 / 휠 / 핀치 ---------- */
const pointers = new Map();
let drag = null;

function onCardPointerDown(e) {
  const fr = e.target.closest('.ph.editable');
  if (!fr) return;
  const path = fr.dataset.img;
  const o = get(path);
  if (!o.src) return; // 빈 칸은 click에서 업로드
  e.preventDefault();
  fr.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const rect = fr.getBoundingClientRect();
  drag = { fr, path, rect, sx: o.x, sy: o.y, ss: o.s, px: e.clientX, py: e.clientY, d0: null };
  if (pointers.size === 2) drag.d0 = pinchDist();
}
function pinchDist() {
  const [a, b] = [...pointers.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
}
function onCardPointerMove(e) {
  if (!drag || !pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const o = get(drag.path);
  if (pointers.size >= 2) {
    if (!drag.d0) { drag.d0 = pinchDist(); drag.ss = o.s; }
    o.s = clamp(drag.ss * (pinchDist() / drag.d0), 0.3, 5);
  } else {
    o.x = clamp(drag.sx + ((e.clientX - drag.px) / drag.rect.width) * 100, -150, 150);
    o.y = clamp(drag.sy + ((e.clientY - drag.py) / drag.rect.height) * 100, -150, 150);
  }
  applyTransform(drag.path);
}
function onCardPointerUp(e) {
  pointers.delete(e.pointerId);
  if (!drag) return;
  if (pointers.size === 0) { drag = null; save(); }
  else { // 핀치 끝나고 한 손가락 남았을 때 기준점 재설정
    const o = get(drag.path);
    const [p] = [...pointers.values()];
    Object.assign(drag, { sx: o.x, sy: o.y, ss: o.s, px: p.x, py: p.y, d0: null });
  }
}
function onCardWheel(e) {
  const fr = e.target.closest('.ph.editable');
  if (!fr) return;
  const path = fr.dataset.img;
  const o = get(path);
  if (!o.src) return;
  e.preventDefault();
  o.s = clamp(o.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), 0.3, 5);
  applyTransform(path);
  save();
}
function onCardClick(e) {
  const fr = e.target.closest('.ph.editable.empty');
  if (fr) pickImage(fr.dataset.img);
}
function onCardDblClick(e) {
  const fr = e.target.closest('.ph.editable');
  if (!fr || fr.classList.contains('empty')) return;
  const o = get(fr.dataset.img);
  o.x = 0; o.y = 0; o.s = 1;
  applyTransform(fr.dataset.img);
  save();
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- 미리보기 배율 ---------- */
let zoomMode = 'fit';
let lastFit = '';
function fit() {
  const stage = $('#stage');
  // 스크롤바가 생겼다 사라지며 폭이 바뀌어도 배율이 흔들리지 않도록, 스크롤바 폭만큼 미리 빼고 계산
  const sbw = stage.offsetWidth - stage.clientWidth;
  const avail = stage.offsetWidth - sbw - 48;
  const s = zoomMode === 'fit' ? Math.min(1, Math.floor((avail / CARD_W) * 1000) / 1000) : +zoomMode;
  const key = `${s}`;
  if (key === lastFit) return;
  lastFit = key;
  $('#scaler').style.transform = `scale(${s})`;
  $('#sizer').style.width = `${Math.floor(CARD_W * s)}px`;
  $('#sizer').style.height = `${Math.floor(CARD_H * s)}px`;
}

/* ---------- PNG 저장 ---------- */
async function exportPng() {
  const btn = $('#btnExport');
  if (!window.htmlToImage) { toast('저장 기능을 불러오는 중이에요. 잠시 후 다시 눌러 주세요.'); return; }
  btn.disabled = true;
  const label = btn.textContent;
  btn.textContent = '저장 중…';
  const node = $('#card');
  try {
    await document.fonts.ready;
    const opts = {
      pixelRatio: +$('#exportScale').value,
      width: CARD_W,
      height: CARD_H,
      cacheBust: false,
      filter: (n) => !(n.classList && n.classList.contains('no-export')),
    };
    node.classList.add('exporting');
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    let url;
    try {
      if (isSafari) await htmlToImage.toPng(node, opts); // Safari는 첫 번째 렌더에서 이미지가 빠질 때가 있어 한 번 더
      url = await htmlToImage.toPng(node, opts);
    } catch (err) {
      console.warn('글꼴 포함 저장 실패, 글꼴 없이 다시 시도', err);
      url = await htmlToImage.toPng(node, { ...opts, skipFonts: true });
    }
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(state.meta.pairName || 'pair').replace(/[\\/:*?"<>|]/g, '')}_페어틀.png`;
    a.click();
    toast('PNG로 저장했어요!');
  } catch (err) {
    console.error(err);
    toast('저장에 실패했어요. 이미지 크기를 줄이거나 1x로 시도해 보세요.');
  } finally {
    node.classList.remove('exporting');
    btn.disabled = false;
    btn.textContent = label;
  }
}

/* ---------- 작업 저장/불러오기 ---------- */
function saveJson() {
  const blob = new Blob([JSON.stringify(state)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${(state.meta.pairName || 'pair').replace(/[\\/:*?"<>|]/g, '')}_페어틀.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function loadJson(e) {
  const file = e.target.files[0];
  if (!file) return;
  try {
    state = deepMerge(defaults(), JSON.parse(await file.text()));
    renderEditor();
    renderCard();
    save();
    toast('불러왔어요!');
  } catch {
    toast('올바른 작업 파일이 아니에요.');
  }
  e.target.value = '';
}

/* ---------- 시작 ---------- */
function init() {
  renderEditor();
  renderCard();

  const ed = $('#editorBody');
  ed.addEventListener('input', onEditorInput);
  ed.addEventListener('click', onEditorClick);
  ed.addEventListener('toggle', (e) => {
    const d = e.target;
    if (d.matches?.('details.sec')) d.open ? openSecs.add(d.dataset.sec) : openSecs.delete(d.dataset.sec);
  }, true);

  $('#btnOpenAll').onclick = () => { SECTIONS.forEach((s) => openSecs.add(s.id)); $$('details.sec').forEach((d) => (d.open = true)); };
  $('#btnCloseAll').onclick = () => { openSecs.clear(); $$('details.sec').forEach((d) => (d.open = false)); };
  $('#btnReset').onclick = () => {
    if (!confirm('모든 내용과 이미지를 지우고 처음 예시로 되돌릴까요?')) return;
    state = defaults();
    renderEditor(); renderCard(); save();
  };

  $('#fileInput').addEventListener('change', onFile);
  $('#jsonInput').addEventListener('change', loadJson);
  $('#btnSave').onclick = saveJson;
  $('#btnLoad').onclick = () => $('#jsonInput').click();
  $('#btnExport').onclick = exportPng;

  const card = $('#card');
  card.addEventListener('pointerdown', onCardPointerDown);
  card.addEventListener('pointermove', onCardPointerMove);
  card.addEventListener('pointerup', onCardPointerUp);
  card.addEventListener('pointercancel', onCardPointerUp);
  card.addEventListener('wheel', onCardWheel, { passive: false });
  card.addEventListener('click', onCardClick);
  card.addEventListener('dblclick', onCardDblClick);

  $$('.zoom-ctl button').forEach((b) => b.addEventListener('click', () => {
    zoomMode = b.dataset.zoom;
    lastFit = '';
    $$('.zoom-ctl button').forEach((x) => x.classList.toggle('on', x === b));
    fit();
  }));
  let fitRaf = 0;
  new ResizeObserver(() => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fit); }).observe($('#stage'));
  document.fonts?.ready.then(fit);
}
document.addEventListener('DOMContentLoaded', init);
