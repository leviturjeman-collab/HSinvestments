(() => {
 const cards=[...document.querySelectorAll('.mosaic-card')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 let observer;
 if(!reduced.matches&&'IntersectionObserver' in window){
  observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('mosaic-enter');observer.unobserve(entry.target)}})},{threshold:.12});
  cards.forEach((card,i)=>{card.style.setProperty('--delay',`${i*110}ms`);observer.observe(card);card.addEventListener('animationend',e=>{if(e.target===card)card.classList.remove('mosaic-enter')})});
 }
 cards.forEach(card=>{
  let frame=0;
  card.addEventListener('pointermove',e=>{
   if(reduced.matches||!fine.matches)return;
   cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.setProperty('--mx',`${(x-.5)*-15}px`);card.style.setProperty('--my',`${(y-.5)*-12}px`);card.style.setProperty('--shine-x',`${x*100}%`);card.style.setProperty('--shine-y',`${y*100}%`)});
  });
  card.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);card.style.setProperty('--mx','0px');card.style.setProperty('--my','0px')});
 });
 reduced.addEventListener('change',()=>{if(reduced.matches){observer?.disconnect();cards.forEach(c=>c.classList.remove('mosaic-enter'))}});
})();
