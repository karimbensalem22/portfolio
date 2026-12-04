const projects=window.portfolioProjects;
const container=document.querySelector('#projects'),dialog=document.querySelector('#project-dialog');let lastTrigger;
projects.forEach((p,i)=>{
 const article=document.createElement('article');article.className='project';article.dataset.projectId=p.id;article.dataset.category=p.filter;article.dataset.categories=(p.filters||[p.filter]).join(' ');
 if(!p.artwork){
 article.innerHTML=`<a class="project-link" href="project.html?project=${p.id}" aria-label="View ${p.title} project"><div class="cover store-cover" style="--case-bg:${p.bg};--case-ink:${p.ink}"><div class="thumb-browser"><img src="assets/${p.asset}-desktop.jpg" alt="${p.title} desktop website preview" loading="lazy" width="1920" height="920"></div><div class="thumb-phone"><img src="assets/${p.asset}-mobile.jpg" alt="${p.title} mobile website preview" loading="lazy" width="390" height="844"></div><div class="view-project"><span>Explore<br>project</span></div></div><div class="project-meta"><h3>${p.title}</h3><p>${p.category}</p></div></a>`;
 }else{
 article.innerHTML=`<a class="project-link" href="project.html?project=${p.id}" aria-label="View ${p.title} project"><div class="cover"><img src="${p.image}" alt="${p.title} project preview" loading="lazy" width="808" height="632"><div class="view-project"><span>Explore<br>project</span></div></div><div class="project-meta"><h3>${p.title}</h3><p>${p.category}</p></div></a>`;
 }container.append(article)
});
const work=document.querySelector('#work'),galleryControls=document.querySelector('.carousel-controls');
const previousProject=document.querySelector('#project-previous'),nextProject=document.querySelector('#project-next'),galleryPosition=document.querySelector('.carousel-position');
const visibleProjects=()=>[...container.children].filter(card=>!card.dataset.clone&&!card.hidden);
const reducedGalleryMotion=matchMedia('(prefers-reduced-motion: reduce)');
let currentProject=0,scrollFrame=0;
function buildEdges(){
 container.querySelectorAll('[data-clone]').forEach(card=>card.remove());
 const cards=visibleProjects();if(cards.length<2)return;
 const copy=(card,side)=>{const clone=card.cloneNode(true);clone.dataset.clone=side;clone.setAttribute('aria-hidden','true');clone.querySelectorAll('a,button').forEach(link=>link.tabIndex=-1);return clone};
 container.prepend(...cards.slice(-2).map(card=>copy(card,'before')));container.append(...cards.slice(0,2).map(card=>copy(card,'after')));
}
function updateCarousel(){
 const cards=visibleProjects(),shown=[...container.children].filter(card=>!card.hidden&&card.offsetWidth>0),center=container.scrollLeft+container.clientWidth/2;
 const selected=shown.reduce((best,card)=>!best||Math.abs(card.offsetLeft+card.offsetWidth/2-center)<Math.abs(best.offsetLeft+best.offsetWidth/2-center)?card:best,null);
 currentProject=Math.max(0,cards.findIndex(card=>card.dataset.projectId===selected?.dataset.projectId));
 [...container.children].forEach(card=>card.classList.toggle('is-current',card===selected));
 const position=`${cards.length?currentProject+1:0} / ${cards.length}`;if(galleryPosition.textContent!==position)galleryPosition.textContent=position;
 previousProject.disabled=nextProject.disabled=cards.length<2;
 document.querySelector('.project-count').textContent=`${cards.length} ${cards.length===1?'project':'projects'}`;
 const active=cards[currentProject],caption=document.querySelector('.work-selection');
 const title=active?.querySelector('h3').textContent||'',category=active?.querySelector('.project-meta p').textContent||'';if(caption.querySelector('h3').textContent!==title)caption.querySelector('h3').textContent=title;if(caption.querySelector('p').textContent!==category)caption.querySelector('p').textContent=category;
}
function alignCard(card,instant=false){if(card)container.scrollTo({left:card.offsetLeft-(container.clientWidth-card.offsetWidth)/2,behavior:instant||reducedGalleryMotion.matches?'instant':'smooth'})}
function goToProject(index,instant=false){const cards=visibleProjects();let card=cards[Math.max(0,Math.min(index,cards.length-1))];if(index<0)card=[...container.querySelectorAll('[data-clone="before"]')].at(-1)||card;if(index>=cards.length)card=container.querySelector('[data-clone="after"]')||card;alignCard(card,instant)}
function setGalleryView(view){
 const carousel=view==='carousel';work.dataset.layout=view;container.classList.toggle('carousel',carousel);container.classList.remove('list');galleryControls.hidden=!carousel;
 container.setAttribute('tabindex',carousel?'0':'-1');if(carousel)container.setAttribute('aria-roledescription','carousel');else container.removeAttribute('aria-roledescription');
 document.querySelectorAll('[data-view]').forEach(button=>{const active=button.dataset.view===view;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))});
 buildEdges();requestAnimationFrame(()=>{if(carousel)goToProject(0,true);else container.scrollLeft=0;updateCarousel()});
}
setGalleryView('carousel');
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>setGalleryView(button.dataset.view)));
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
 document.querySelectorAll('[data-filter]').forEach(other=>{other.classList.toggle('active',other===button);other.setAttribute('aria-pressed',String(other===button))});
 [...container.children].filter(card=>!card.dataset.clone).forEach(card=>{card.hidden=button.dataset.filter!=='all'&&!card.dataset.categories.split(' ').includes(button.dataset.filter)});
 buildEdges();requestAnimationFrame(()=>{if(container.classList.contains('carousel'))goToProject(0,true);updateCarousel()});
}));
previousProject.addEventListener('click',()=>goToProject(currentProject-1));nextProject.addEventListener('click',()=>goToProject(currentProject+1));
container.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{updateCarousel();scrollFrame=0})},{passive:true});
container.addEventListener('scrollend',()=>{if(container.querySelector('.is-current')?.dataset.clone){goToProject(currentProject,true);updateCarousel()}});
window.addEventListener('resize',()=>{if(container.classList.contains('carousel'))alignCard(visibleProjects()[currentProject],true);updateCarousel()});
window.addEventListener('portfolio:pagechange',event=>{if(event.detail.page==='work'){document.querySelector('[data-filter="all"]').click();setGalleryView('carousel')}});
container.addEventListener('keydown',event=>{if(event.target!==container||!container.classList.contains('carousel'))return;const targets={ArrowLeft:currentProject-1,ArrowRight:currentProject+1,Home:0,End:visibleProjects().length-1};if(event.key in targets){event.preventDefault();goToProject(targets[event.key])}});
let drag=null,suppressProjectClick=false;
container.addEventListener('pointerdown',event=>{if(event.pointerType!=='mouse'||event.button!==0||!container.classList.contains('carousel'))return;drag={pointer:event.pointerId,x:event.clientX,left:container.scrollLeft,moved:false};suppressProjectClick=false});
container.addEventListener('pointermove',event=>{if(!drag)return;const dx=event.clientX-drag.x;if(Math.abs(dx)>6&&!drag.moved){drag.moved=true;container.classList.add('is-dragging');container.setPointerCapture(drag.pointer)}if(drag.moved){event.preventDefault();container.scrollLeft=drag.left-dx}});
function finishProjectDrag(){if(!drag)return;const moved=drag.moved;suppressProjectClick=moved;container.classList.remove('is-dragging');if(container.hasPointerCapture(drag.pointer))container.releasePointerCapture(drag.pointer);drag=null;if(moved){updateCarousel();alignCard(container.querySelector('.is-current'))}}
container.addEventListener('pointerup',finishProjectDrag);container.addEventListener('pointercancel',()=>{finishProjectDrag();suppressProjectClick=false});window.addEventListener('pointerup',finishProjectDrag);
container.addEventListener('click',event=>{if(suppressProjectClick){event.preventDefault();event.stopPropagation();suppressProjectClick=false}},true);container.addEventListener('dragstart',event=>{if(container.classList.contains('carousel'))event.preventDefault()});
document.querySelector('#year').textContent=new Date().getFullYear();
