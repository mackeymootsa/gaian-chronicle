(() => {
  const valid = ['en','sv','uk'];
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k,v) => { try { localStorage.setItem(k,v); } catch {} };
  const params = new URLSearchParams(location.search);
  const preferred = (navigator.languages || [navigator.language]).map(s=>s.split('-')[0]).find(s=>valid.includes(s));
  const lang = [params.get('lang'),get('swedenLayerLang'),preferred,'en'].find(s=>valid.includes(s));
  const theme = ['light','dark'].includes(params.get('theme')) ? params.get('theme') : get('swedenAtlasTheme') === 'light' ? 'light' : 'dark';
  document.documentElement.lang=lang;
  document.documentElement.dataset.theme=theme;
  set('swedenLayerLang',lang);set('swedenAtlasTheme',theme);
  const words={
    en:['Atlas home','Layer explorer','Vacation story','Language','Appearance','Light mode','Dark mode','Family atlas navigation'],
    sv:['Atlasens startsida','Utforska Sveriges lager','Semesterberättelse','Språk','Utseende','Ljust läge','Mörkt läge','Familjeatlasens navigering'],
    uk:['Головна','Шари Швеції','Історія подорожі','Мова','Вигляд','Світла тема','Темна тема','Навігація сімейного атласу']
  }[lang];
  const page=document.documentElement.dataset.page;
  const path=(p)=>p+'?'+new URLSearchParams({lang,theme:document.documentElement.dataset.theme});
  window.Atlas={lang, get, set, path, pick:(a)=>a[valid.indexOf(lang)]};
  document.addEventListener('DOMContentLoaded',()=>{
    const nav=document.createElement('nav');nav.className='atlas-nav';nav.setAttribute('aria-label',words[7]);
    nav.innerHTML='<div class="atlas-nav-inner"><div class="atlas-links">'+['index','explorer','vacation'].map((p,i)=>'<a href="'+path(p+'.html')+'"'+(page===p?' aria-current="page"':'')+'>'+words[i]+'</a>').join('')+'</div><div class="atlas-controls"><label><span>'+words[3]+'</span><select id="atlas-lang"><option value="en">English</option><option value="sv">Svenska</option><option value="uk">Українська</option></select></label><button id="atlas-theme" type="button"></button></div></div>';
    document.body.prepend(nav);
    const select=nav.querySelector('#atlas-lang');select.value=lang;
    select.addEventListener('change',()=>{set('swedenLayerLang',select.value);const url=new URL(location.href);url.searchParams.set('lang',select.value);url.searchParams.set('theme',document.documentElement.dataset.theme);location.href=url.href;});
    const btn=nav.querySelector('#atlas-theme');
    const sync=()=>{const dark=document.documentElement.dataset.theme==='dark';btn.textContent=dark?'☀ '+words[5]:'☾ '+words[6];btn.setAttribute('aria-label',words[4]+': '+(dark?words[5]:words[6]));document.querySelectorAll('a[href]').forEach(a=>{const href=a.getAttribute('href');if(/^(index|explorer|vacation|last-metre)\.html(?:\?|$)/.test(href))a.href=path(href.split('?')[0]);});};
    btn.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;set('swedenAtlasTheme',next);const url=new URL(location.href);url.searchParams.set('theme',next);history.replaceState(null,'',url);sync();});
    sync();
  });
})();