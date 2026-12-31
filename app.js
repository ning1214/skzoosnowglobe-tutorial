{
const $ = s => document.querySelector(s), deck = $('#deck');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt = s => esc(s)
  .replace(/`([^`]+)`/g, '<kbd>$1</kbd>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/\[([^\]]+)\]\((https:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
const src = n => n === 'cover' ? 'cover.jpg' : `img-${n <= 88 ? 1 : 2}/${String(n).padStart(3, '0')}.webp`;

const table = t => `<table><thead><tr>${t[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${
  t.slice(1).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

const step = (c, s, i) => {
  const pics = (s.img || []).map(x => Array.isArray(x) ? x : [x, '']);
  return `<section class="slide step ${c.dark ? 'dark' : ''} ${pics.length ? '' : 'solo'}" id="${c.id}-${i + 1}" style="--c:${c.color}" data-name="${esc(c.name)}" data-pos="${i + 1} / ${c.steps.length}">
  <div class="txt"><p class="num">${esc(c.name)}，第 ${i + 1} 步</p><h3>${esc(s.t)}</h3>
  ${s.p.length > 1 ? `<ol>${s.p.map(p => `<li>${fmt(p)}</li>`).join('')}</ol>` : `<p>${fmt(s.p[0])}</p>`}
  ${s.table ? table(s.table) : ''}${s.tip ? `<p class="tip">${fmt(s.tip)}</p>` : ''}
  ${s.link ? `<a class="review" href="#${s.link[0]}">${esc(s.link[1])}</a>` : ''}</div>
  ${pics.length ? `<div class="pics n${pics.length}">${pics.map(([n, cap]) =>
    `<figure><button data-zoom aria-label="放大截圖"><img loading="lazy" src="${src(n)}" alt="${esc(cap || s.t)}"></button>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`).join('')}</div>` : ''}
  </section>`;
};

deck.insertAdjacentHTML('beforeend', CHAPTERS.map(c => `
<section class="slide chap ${c.dark ? 'dark' : ''}" id="${c.id}" style="--c:${c.color}" data-name="${esc(c.name)}" data-pos="章節開始">
  <div><h2>${esc(c.name)}</h2><p>${fmt(c.intro)}</p><p class="count">共 ${c.steps.length} 步</p></div>
  <img loading="lazy" class="${c.group || c.id === 'body' ? 'fit' : ''}" src="${src(c.cover)}" alt="${esc(c.name)}">
</section>${c.steps.map((s, i) => step(c, s, i)).join('')}`).join(''));

$('#list').innerHTML = CHAPTERS.map(c => `<button data-go="${c.id}" class="${c.dark ? 'dark' : ''}" style="--c:${c.color}"><img loading="lazy" src="${src(c.cover)}" alt=""><span>${esc(c.name)}</span><span><small>${c.steps.length} 步</small></span></button>`).join('');

const slides = [...deck.children];
let at = 0;
const show = () => {
  const s = slides[at];
  $('#where').innerHTML = s.dataset.name ? `<span class="nm">${esc(s.dataset.name)}　</span>${s.dataset.pos}` : '';
  $('#prog').style.width = at / (slides.length - 1) * 100 + '%';
  $('#prev').disabled = at === 0;
  $('#next').disabled = at === slides.length - 1;
  document.title = (s.dataset.name ? s.dataset.name + '｜' : '') + '聖誕水晶球 Blender 教學';
};
const go = (i, jump) => {
  at = Math.max(0, Math.min(slides.length - 1, i));
  deck.scrollTo({left: at * deck.clientWidth, behavior: jump || calm.matches ? 'instant' : 'smooth'});
  show();
  save();
};
const save = () => { try { history.replaceState(null, '', '#' + slides[at].id); } catch {} };
const fromHash = () => { const i = slides.findIndex(s => s.id === location.hash.slice(1)); if (i >= 0) go(i, true); };

let timer;
deck.addEventListener('scroll', () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const i = Math.round(deck.scrollLeft / deck.clientWidth);
    if (i !== at) { at = i; show(); save(); }
  }, 120);
});
addEventListener('resize', () => go(at, true));
addEventListener('hashchange', fromHash);
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
  const to = {ArrowRight: at + 1, PageDown: at + 1, ArrowLeft: at - 1, PageUp: at - 1, Home: 0, End: slides.length - 1}[e.key];
  if (to !== undefined) { e.preventDefault(); go(to); }
});
$('#next').onclick = () => go(at + 1);
$('#prev').onclick = () => go(at - 1);
$('#begin').onclick = () => go(1);
$('#menu').onclick = () => $('#toc').showModal();
document.addEventListener('click', e => {
  const z = e.target.closest('[data-zoom]'), g = e.target.closest('[data-go]');
  if (z) { const i = z.querySelector('img'), b = $('#zoom img'); b.src = i.src; b.alt = i.alt; $('#zoom').showModal(); }
  if (g) { $('#toc').close(); go(slides.findIndex(s => s.id === g.dataset.go), true); }
  if (e.target.closest('[data-close]') || e.target.matches('dialog')) e.target.closest('dialog').close();
});
show();
fromHash();
}
