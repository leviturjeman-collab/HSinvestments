(() => {
 const panels=[...document.querySelectorAll('.service-panel')];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 let observer;
 if(!reduce.matches && 'IntersectionObserver' in window){
  observer=new IntersectionObserver(entries=>{
   const visible=entries.filter(e=>e.isIntersecting);
   visible.forEach((entry,i)=>{
    const panel=entry.target;
    panel.style.setProperty('--service-delay',`${i*130}ms`);
    panel.classList.add('service-arrive');
    observer.unobserve(panel);
   });
  },{threshold:.12});
  panels.forEach(panel=>{
   observer.observe(panel);
   panel.addEventListener('animationend',e=>{if(e.animationName==='service-photo-in')panel.classList.remove('service-arrive')});
  });
 }
 reduce.addEventListener('change',()=>{if(reduce.matches){observer?.disconnect();panels.forEach(panel=>panel.classList.remove('service-arrive'))}});
})();
