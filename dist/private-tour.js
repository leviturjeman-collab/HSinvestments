(() => {
 const spaces=[['La residencia','14',2],['Piscina y jardín','04',105],['El porche','23',92],['Salón','47',17],['Comedor','51',24],['Cocina','53',28],['Suite principal','58',72],['Vestidor','65',55],['Baño de la suite','67',62],['Gimnasio','85',83],['Bodega','90',12],['Pabellón del jardín','96',125]];
 const stage=document.querySelector('#tour-stage'),img=document.querySelector('#tour-image'),film=document.querySelector('#tour-film'),nav=document.querySelector('#tour-spaces');
 let current=0,mode='photo',zoom=1,x=0,y=0,drag=null;
 nav.innerHTML=spaces.map((s,i)=>`<button data-space="${i}" aria-pressed="${i===0}"><span>${String(i+1).padStart(2,'0')}</span>${s[0]}<span>↗</span></button>`).join('');
 function transform(){const maxX=(zoom-1)*stage.clientWidth/2,maxY=(zoom-1)*stage.clientHeight/2;x=Math.max(-maxX,Math.min(maxX,x));y=Math.max(-maxY,Math.min(maxY,y));img.style.transform=`translate(${x}px,${y}px) scale(${zoom})`;stage.classList.toggle('zoomed',zoom>1)}
 function reset(){zoom=1;x=y=0;transform()}
 function choose(i){current=(i+spaces.length)%spaces.length;const s=spaces[current];reset();document.querySelector('#tour-title').textContent=mode==='plan'?'Planos originales':s[0];document.querySelector('#tour-number').textContent=`${String(current+1).padStart(2,'0')} / 12`;nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.space===current)));film.pause();film.hidden=mode!=='video';img.hidden=mode==='video';img.style.objectFit=mode==='plan'?'contain':'cover';stage.classList.toggle('show-plan',mode==='plan');
  if(mode==='video'){const seek=()=>{film.currentTime=s[2];film.play().catch(()=>{document.querySelector('#tour-hint').textContent='Pulsa de nuevo el espacio para iniciar el vídeo.'})};if(film.readyState>=1)seek();else{film.addEventListener('loadedmetadata',seek,{once:true});film.load()}}
  else {img.src=mode==='plan'?`assets/real/plan-${current%3}.png`:`assets/real/villa-lario-${s[1]}.jpg`;img.alt=mode==='plan'?'Plano original de Villa Lario':s[0]+' de Villa Lario';if(!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.4},{opacity:1}],{duration:550})}
 }
 nav.addEventListener('click',e=>{const b=e.target.closest('[data-space]');if(b)choose(+b.dataset.space)});
 document.querySelector('#tour-back').onclick=()=>choose(current-1);document.querySelector('#tour-next').onclick=()=>choose(current+1);
 for(const m of ['photo','video','plan'])document.querySelector('#tour-'+m).onclick=()=>{mode=m;for(const v of ['photo','video','plan'])document.querySelector('#tour-'+v).setAttribute('aria-pressed',String(v===m));document.querySelector('#tour-hint').textContent=m==='video'?'Selección por estancias del vídeo original.':m==='plan'?'Tres plantas originales. Anterior y siguiente cambian de planta.':'Fotografías reales. Amplía y arrastra para mirar los detalles.';choose(current)};
 document.querySelector('#tour-full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.requestFullscreen()}catch{stage.classList.toggle('expanded')}};
 document.querySelector('#zoom-in').onclick=()=>{zoom=Math.min(3,zoom+.3);transform()};document.querySelector('#zoom-out').onclick=()=>{zoom=Math.max(1,zoom-.3);transform()};document.querySelector('#zoom-reset').onclick=reset;
 stage.addEventListener('pointerdown',e=>{if(zoom<=1||mode==='video'||e.target.closest('button'))return;drag={px:e.clientX,py:e.clientY,x,y};stage.setPointerCapture(e.pointerId)});stage.addEventListener('pointermove',e=>{if(!drag)return;x=drag.x+e.clientX-drag.px;y=drag.y+e.clientY-drag.py;transform()});for(const evt of ['pointerup','pointercancel'])stage.addEventListener(evt,()=>drag=null);img.draggable=false;
 new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)film.pause()},{threshold:0}).observe(stage);
 choose(0);
})();

