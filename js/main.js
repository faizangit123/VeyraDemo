'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const header = $('header');
const menu = $('.menu-button');
function toggleMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => toggleMenu(!header.classList.contains('open')));
document.addEventListener('click', e => { if (!header.contains(e.target)) toggleMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const places = ['positano','kyoto','bali','dolomites'];
const key = 'veyra-favourites';
let saved = new Set();
let timeout;
function announce(text) {
  clearTimeout(timeout);
  $('#notice').textContent = text;
  timeout = setTimeout(() => { $('#notice').textContent = ''; }, 2600);
}
function displaySaved() {
  $('#total').textContent = saved.size || '';
  all('[data-save]').forEach(button => {
    const name = button.dataset.save;
    const selected = saved.has(name);
    button.setAttribute('aria-pressed', selected);
    button.setAttribute('aria-label', (selected ? 'Unsave ' : 'Save ') + name[0].toUpperCase() + name.slice(1));
  });
  if ($('#saved')) {
    all('.card').forEach(card => { card.hidden = !saved.has(card.dataset.place); });
    $('.empty').hidden = saved.size > 0;
  }
}
function restore() {
  try {
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(list)) saved = new Set(list.filter(name => places.includes(name)));
  } catch { /* The browser can disable storage in private mode. */ }
  displaySaved();
}
restore();
window.addEventListener('pageshow', restore);
window.addEventListener('storage', restore);
all('[data-save]').forEach(button => button.addEventListener('click', () => {
  const name = button.dataset.save;
  const removing = saved.has(name);
  removing ? saved.delete(name) : saved.add(name);
  displaySaved();
  try {
    localStorage.setItem(key, JSON.stringify([...saved]));
    announce(removing ? 'Removed from saved places' : 'Added to saved places');
  } catch { announce('Storage is blocked. Changes will last only on this page.'); }
  if ($('#saved')) ($('.card:not([hidden]) .save') || $('.empty a')).focus();
}));

if ($('.hero')) {
  const slides = all('.slide');
  const thumbs = all('.thumb');
  const count = slides.length;
  let current = 0;
  function show(index) {
    current = (index + count) % count;
    const refocus = document.activeElement.closest('.slide, .thumb');
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      thumbs[i].hidden = i === current;
      thumbs[i].style.order = (i - current + count) % count;
    });
    $('.counter b').textContent = String(current + 1).padStart(2, '0');
    $('.counter').style.setProperty('--progress', ((current + 1) / count * 100) + '%');
    if (refocus && refocus.hidden) slides[current].querySelector('a').focus({preventScroll:true});
  }
  $('#prev').onclick = () => show(current - 1);
  $('#next').onclick = () => show(current + 1);
  thumbs.forEach((thumb,i) => { thumb.onclick = () => show(i); });
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || header.classList.contains('open')) return;
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
  let start;
  $('.hero').addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
  $('.hero').addEventListener('touchend', e => {
    if (!start || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.5)) show(current + (dx < 0 ? 1 : -1));
    start = null;
  }, {passive:true});
}
if ($('.tools')) {
  let filter = 'All';
  const search = $('input');
  function apply() {
    const query = search ? search.value.trim().toLowerCase() : '';
    all('[data-filter]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.filter === filter));
    all('.card').forEach(card => {
      const data = card.dataset;
      const match = filter === 'All' || data.region === filter || data.days + ' days' === filter;
      card.hidden = !match || !data.key.toLowerCase().includes(query);
    });
    $('.empty').hidden = Boolean($('.card:not([hidden])'));
  }
  all('[data-filter]').forEach(btn => btn.onclick = () => { filter = btn.dataset.filter; apply(); });
  if (search) search.oninput = apply;
  $('#clear').onclick = () => { filter = 'All'; if (search) search.value = ''; apply(); };
  apply();
}
if ($('#print')) {
  let closed = [];
  window.addEventListener('beforeprint', () => {
    closed = all('details:not([open])');
    closed.forEach(item => item.open = true);
  });
  window.addEventListener('afterprint', () => closed.forEach(item => item.open = false));
  $('#print').onclick = () => window.print();
}
