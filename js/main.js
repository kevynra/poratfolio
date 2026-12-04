(()=>{
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* apariciones al entrar, una sola vez */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.rv').forEach(e=>io.observe(e));
/* menú: marca la sección actual */
const links=[...document.querySelectorAll('nav a[data-s]')];
const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('cur',a.dataset.s===e.target.id))}),{rootMargin:'-50% 0px -50% 0px'});
document.querySelectorAll('.sec').forEach(s=>so.observe(s));
/* frase central: cada palabra se enciende al pasar */
const idea=document.getElementById('idea');if(!idea)return;
const h=idea.querySelector('h2');
h.innerHTML=h.textContent.split(' ').map(w=>'<span class="w">'+w+'</span>').join(' ');
const ws=[...h.querySelectorAll('.w')];
function reveal(){
const r=idea.getBoundingClientRect(),H=innerHeight;
const q=rm?1:Math.max(0,Math.min(1,(H*.8-r.top)/(r.height*.7))),n=Math.round(q*ws.length);
ws.forEach((w,i)=>w.classList.toggle('on',i<n));
if(!rm)requestAnimationFrame(reveal)}
reveal();
})();
