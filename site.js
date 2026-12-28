(() => {
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const menu = $('#menu');
  const nav = $('#nav');
  const language = $('#language');
  const navItems = all('nav a');
  const sections = navItems.map(a => $(a.hash));
  const filter = all('[data-topic]');
  const publications = all('.pub');
  let lang = 'en', timer;
  function syncLanguage(next) {
    lang = next;
    document.documentElement.lang = lang;
    for (const node of all('[data-zh]')) {
      node.dataset.en ??= node.getAttribute('aria-label');
      node.setAttribute('aria-label', lang === 'en' ? node.dataset.en : node.dataset.zh);
    }
    language.setAttribute('aria-label',lang === 'en' ? '切换至中文' : 'Switch to English');
    language.setAttribute('title',language.getAttribute('aria-label'));
    document.title = lang === 'en' ? 'Jing Yang · 杨京 | Tongji University' : '杨京 · Jing Yang | 同济大学';
    current();
  }
  function expand(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => expand(!nav.classList.contains('open')));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) expand(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {expand(false);menu.focus();}
  });
  document.addEventListener('focusin', e => { if (!e.target.closest('header')) expand(false); });
  function current() {
    const top = $('header').offsetHeight + 68;
    let active = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= top) active = i;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) {
      const dest = navItems.findIndex(node => node.hash === location.hash);
      active = dest > active && sections[dest].getBoundingClientRect().top < innerHeight ? dest : sections.length-1;
    }
    navItems.forEach((a,i) => {
      if (active === i) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll',current,{passive:true});
  window.addEventListener('resize',() => {if (innerWidth > 730) expand(false);current();});
  window.addEventListener('load',current);
  window.addEventListener('hashchange',current);
  language.addEventListener('click', () => {
    const anchor = sections.findLast(s => s.getBoundingClientRect().top <= $('header').offsetHeight + 35);
    const from = anchor?.getBoundingClientRect().top;
    syncLanguage(lang === 'en' ? 'zh-CN' : 'en');
    if (anchor) window.scrollBy({top:anchor.getBoundingClientRect().top - from,behavior:'instant'});
    try { localStorage.setItem('jy.site.lang',lang); } catch {}
  });
  try { if (localStorage.getItem('jy.site.lang') === 'zh-CN') lang = 'zh-CN'; } catch {}
  syncLanguage(lang);
  function announce(en,cn) {
    clearTimeout(timer);
    $('#notice').textContent = lang === 'en' ? en : cn;
    timer = setTimeout(() => $('#notice').textContent='',1900);
  }
  filter.forEach(btn => btn.addEventListener('click',() => {
    filter.forEach(f => f.setAttribute('aria-pressed',String(f===btn)));
    publications.forEach(pub => {pub.hidden = btn.dataset.topic!=='all' && pub.dataset.field!==btn.dataset.topic;});
    $('.contribution').style.visibility = btn.dataset.topic==='seg' ? 'hidden' : '';
    current();
  }));
  all('.cite').forEach(btn => btn.addEventListener('click', () => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    panel.hidden = !panel.hidden;
    btn.setAttribute('aria-expanded',String(!panel.hidden));
  }));
  async function copy(node,kind) {
    try {
      await navigator.clipboard.writeText(node.textContent.trim());
      if (kind==='bib') announce('BibTeX copied','已复制 BibTeX');
      else announce('Email address copied','已复制邮箱地址');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(node);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      announce('Text selected. Copy it with your device.','已选中文字，请手动复制');
    }
  }
  all('.copy').forEach(btn => btn.addEventListener('click', () => copy(btn.nextElementSibling.querySelector('code'),'bib')));
  $('.copy-mail').addEventListener('click',() => copy($('.email a'),'email'));
})();

// The local five-page bundle also works when opened directly from disk.
if(location.protocol==='file:'){
 for(const a of document.querySelectorAll('a[href^="./"]')) {
   if(a.pathname.endsWith('/'))a.pathname+='index.html';
 }
}
(()=>{
 const q=new URLSearchParams(location.search);
 const root=document.documentElement;
 const picker=document.getElementById('language');
 const home=!!document.querySelector('#experience');
 let pref=q.get('lang');
 if(!pref && !home){try{pref=localStorage.getItem('jy.site.lang')}catch{}}
 if(pref && (pref.startsWith('zh')!==root.lang.startsWith('zh'))) picker.click();
 if(!home)picker.addEventListener('click',()=>{
   try{localStorage.setItem('jy.site.lang',root.lang)}catch{}
 });
})();
