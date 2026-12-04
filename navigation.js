(()=>{
 const pages={home:{path:'./',title:'Karim Bensalem — Design & Development'},work:{path:'work/',title:'Selected Work — Karim Bensalem'},about:{path:'about/',title:'About — Karim Bensalem'},contact:{path:'contact/',title:'Let’s Talk — Karim Bensalem'}};
 const sections=[...document.querySelector('#site-main').children];
 const resolve=()=>{const hash=location.hash.slice(1);if(pages[hash])return hash;const file=location.pathname.split('/').filter(Boolean).pop().replace(/\.html$/,'');return pages[file]?file:'home'};
 let transition;
 function show(page,focus=false){
  document.documentElement.dataset.page=page;
  sections.forEach(section=>{section.hidden=section.id!==page});
  document.querySelectorAll('header [data-page]').forEach(link=>{if(link.dataset.page===page)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')});
  document.title=pages[page].title;
  window.scrollTo({top:0,left:0,behavior:'instant'});
  window.dispatchEvent(new Event('resize'));
  window.dispatchEvent(new CustomEvent('portfolio:pagechange',{detail:{page}}));
  if(focus){const title=document.querySelector(`#${page} h1, #${page} h2`);if(title){title.setAttribute('tabindex','-1');title.focus({preventScroll:true})}}
 }
 function navigate(page){
  if(page===resolve()){window.scrollTo({top:0,behavior:'smooth'});return}
  transition?.skipTransition();
  const change=()=>{history.pushState({page},'',new URL(pages[page].path,document.baseURI).pathname);show(page,true)};
  if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches)transition=document.startViewTransition(change);else change();
 }
 document.addEventListener('click',event=>{const link=event.target.closest('a[data-page]');if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target==='_blank')return;event.preventDefault();navigate(link.dataset.page)});
 window.addEventListener('popstate',()=>show(resolve(),true));
 window.addEventListener('hashchange',()=>show(resolve(),true));
 history.scrollRestoration='manual';show(resolve());
 const form=document.querySelector('#contact-brief');
 form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;const data=new FormData(form);const name=String(data.get('name')||'').trim(),reply=String(data.get('reply')||'').trim(),message=String(data.get('message')||'').trim();const text=[name?`Hi Karim, I’m ${name}.`:'Hi Karim,',message,reply?`You can reply to me at: ${reply}`:''].filter(Boolean).join('\n\n');window.open(`https://api.whatsapp.com/send/?phone=21629071954&text=${encodeURIComponent(text)}&type=phone_number&app_absent=0`,'_blank','noopener,noreferrer')});
})();
