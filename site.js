'use strict';

const root = document.documentElement;
const lang = document.getElementById('language');
const nav = document.getElementById('main-nav');
const menu = document.querySelector('.menu-toggle');
const items = Array.from(nav.querySelectorAll('a')).map(link => ({
  link,
  section: document.getElementById(link.hash.slice(1))
}));
const chinese = () => root.lang === 'zh-CN';
const label = (en, zh) => chinese() ? zh : en;

function translate() {
  const locale = chinese() ? 'zh' : 'en';
  document.title = label('Xiuwei Zhang | 张修伟 · Southeast University','张修伟 | Xiuwei Zhang · 东南大学');
  document.querySelectorAll('[data-zh-label]').forEach(node => {
    node.setAttribute('aria-label',node.getAttribute('data-' + locale + '-label'));
  });
  document.querySelectorAll('[data-zh-alt]').forEach(node => {
    if (!node.dataset.enAlt) node.dataset.enAlt = node.alt;
    node.alt = node.getAttribute('data-' + locale + '-alt');
  });
}
translate();

function closeMenu() {
  menu.setAttribute('aria-expanded','false');
  nav.classList.remove('open');
}
menu.addEventListener('click', () => {
  const expanded = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded',String(expanded));
  if (expanded) items[0].link.focus({preventScroll:true});
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) closeMenu();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener('focusin',e => {
  if (!e.target.closest('.masthead')) closeMenu();
});
window.matchMedia('(max-width:735px)').addEventListener('change', closeMenu);

function markCurrent() {
  const marker = document.querySelector('.masthead').offsetHeight + Math.min(100, innerHeight * 0.18);
  let active = items[0];
  for (const item of items) {
    if (item.section.getBoundingClientRect().top <= marker) active = item;
  }
  if (window.scrollY > 5 && Math.ceil(window.scrollY + innerHeight) >= root.scrollHeight - 2) active = items.at(-1);
  for (const item of items) {
    if (item === active) item.link.setAttribute('aria-current','location');
    else item.link.removeAttribute('aria-current');
  }
}
let frame = 0;
function scheduleMark() {
  if (frame) return;
  frame = requestAnimationFrame(() => { frame=0; markCurrent(); });
}
addEventListener('scroll', scheduleMark, {passive:true});
addEventListener('resize', scheduleMark);
addEventListener('load', markCurrent);
document.fonts.ready.then(markCurrent);

lang.addEventListener('click', () => {
  const current = items.find(({link}) => link.hasAttribute('aria-current'))?.section;
  const top = current?.getBoundingClientRect().top;
  root.lang = chinese() ? 'en' : 'zh-CN';
  translate();
  try {
    const locale = chinese() ? 'zh' : 'en';
    localStorage.setItem('xz-language',locale);
    const url = new URL(location.href);
    url.searchParams.set('lang',locale);
    history.replaceState(null,'',url);
  } catch {}
  if (current && current.id !== 'about') scrollBy({top:current.getBoundingClientRect().top-top, behavior:'instant'});
  scheduleMark();
});

function followHash() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('details')) target.open = true;
}
addEventListener('hashchange',followHash);
followHash();
document.querySelectorAll('details').forEach(d => d.addEventListener('toggle',scheduleMark));

for (const trigger of document.querySelectorAll('[data-open]')) {
  trigger.addEventListener('click', e => {
    const modal = document.getElementById(trigger.dataset.open);
    if (!modal?.showModal) return;
    e.preventDefault();
    modal.showModal();
    modal.scrollTop = 0;
  });
}
for (const modal of document.querySelectorAll('dialog')) {
  modal.querySelector('[data-dismiss]').addEventListener('click',()=>modal.close());
  modal.addEventListener('click', e => {if (e.target === modal) modal.close();});
  modal.addEventListener('close', () => {
    const status = modal.querySelector('.feedback');
    if (status) status.textContent = '';
  });
}
for (const btn of document.querySelectorAll('[data-copy]')) {
  btn.addEventListener('click', async () => {
    const node = document.getElementById(btn.dataset.copy);
    const status = btn.nextElementSibling;
    let copied = false;
    try {
      await navigator.clipboard.writeText(node.textContent.trim());
      copied = true;
    } catch {
      const selection = getSelection();
      const range = document.createRange();
      range.selectNodeContents(node);
      selection.removeAllRanges();
      selection.addRange(range);
      try { copied = document.execCommand('copy'); } catch {}
      if (copied) selection.removeAllRanges();
    }
    status.textContent = copied ? label('Copied','已复制') : label('Text selected. Use your device’s copy command.','文字已选中，请使用设备的复制功能。');
  });
}

