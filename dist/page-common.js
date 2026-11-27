(() => {
  const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('header nav');
  menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
  document.querySelector('#year').textContent=new Date().getFullYear();
  const form=document.querySelector('#contact-form');
  document.querySelectorAll('[data-interest]').forEach(a=>a.addEventListener('click',()=>{form.elements.interest.value=a.dataset.interest}));
  form.addEventListener('submit',e=>{
    e.preventDefault();const data=new FormData(form);
    const body=`Nombre: ${data.get('name')}\nCorreo: ${data.get('email')}\nTeléfono: ${data.get('phone')||'No indicado'}\nMunicipio: ${data.get('location')||'No indicado'}\nInterés: ${data.get('interest')}\n\n${data.get('message')||''}`;
    location.href='mailto:info@hsinvestmentsgroup.com?subject='+encodeURIComponent('Consulta HS Investments — '+data.get('interest'))+'&body='+encodeURIComponent(body);
    document.querySelector('#form-status').textContent='Consulta preparada. Completa el envío en tu aplicación de correo. También puedes contactar por teléfono o WhatsApp.';
  });
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const expanded=document.querySelector('.service-expanded');
  const triggers=[...document.querySelectorAll('[data-service]')];let activeTrigger=null;
  triggers.forEach(button=>button.addEventListener('click',()=>{
    activeTrigger=button;expanded.hidden=false;
    triggers.forEach(b=>b.setAttribute('aria-expanded',String(b===button)));
    expanded.querySelectorAll('article').forEach(a=>a.hidden=a.id!==button.getAttribute('aria-controls'));
    expanded.focus({preventScroll:true});expanded.scrollIntoView({behavior:reduce?'instant':'smooth',block:'start'});
  }));
  document.querySelectorAll('.close-service').forEach(button=>button.addEventListener('click',()=>{expanded.hidden=true;triggers.forEach(b=>b.setAttribute('aria-expanded','false'));activeTrigger?.focus()}));
  const film=document.querySelector('#hero-film');if(film){film.muted=true;film.play().catch(()=>{})}
})();
