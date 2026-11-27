(() => {
  const modal=document.createElement('dialog');
  modal.id='contact-modal';modal.setAttribute('aria-labelledby','contact-modal-title');modal.setAttribute('aria-describedby','contact-modal-intro');
  modal.innerHTML=`<div class="contact-modal-inner"><button type="button" class="contact-modal-close" aria-label="Cerrar contacto">×</button><div class="contact-modal-brand" aria-label="HS Investments"><span>HS</span><small>INVESTMENTS</small></div><h2 id="contact-modal-title">Hablemos de tu proyecto</h2><p id="contact-modal-intro">Cuéntanos qué necesitas. Te ayudamos con el siguiente paso.</p><form id="modal-contact-form"><label for="modal-name">Nombre</label><input id="modal-name" name="name" placeholder="Escribe tu nombre" autocomplete="name" required maxlength="150"><label for="modal-email">Correo electrónico</label><input id="modal-email" name="email" type="email" placeholder="tu@email.com" autocomplete="email" required maxlength="254"><label for="modal-interest">Me interesa</label><select id="modal-interest" name="interest" required><option value="" disabled selected>Selecciona una opción</option>Quiero vender o valorar un terreno</option><option>Quiero vender o valorar una vivienda</option><option>Busco oportunidades de inversión</option><option>Necesito asesoramiento para desarrollar una promoción</option><option>Información de una propiedad</option><option>Otra consulta</option></select><label for="modal-message">Tu mensaje</label><textarea id="modal-message" name="message" rows="3" placeholder="Cuéntanos brevemente tu proyecto o consulta…" maxlength="3000"></textarea><button type="submit" class="contact-modal-submit">Preparar consulta</button><p class="contact-modal-note">Podrás revisar el correo antes de enviarlo.</p><p class="contact-modal-status" role="status"></p></form><div class="contact-modal-channels"><a href="https://wa.me/message/5Z4MKBV5UWELK1" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.2A8.5 8.5 0 1 1 20 11.5Z"/><path d="M8 7c0 4 3 7 7 7l1-2-3-1-1 1-2-2 1-1-1-2Z"/></svg><span>WhatsApp</span></a><a href="tel:+34675060459"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m5 3 4 1 1 5-3 1c2 4 3 5 7 7l1-3 5 1 1 4c0 2-3 3-5 2C8 19 5 16 3 8 2 6 3 3 5 3Z"/></svg><span>Llamar</span></a></div></div>`;
  document.body.append(modal);
  const form=modal.querySelector('form');let opener=null;
  window.HSContact={open(options={}){
    opener=document.activeElement;
    if(options.interest)form.elements.interest.value=options.interest;
    if(options.message)form.elements.message.value=options.message;
    modal.querySelector('.contact-modal-status').textContent='';
    document.documentElement.classList.add('contact-modal-open');
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
  }};
  modal.querySelector('.contact-modal-close').addEventListener('click',()=>modal.close());
  let backdropStart=false;
  modal.addEventListener('pointerdown',e=>{backdropStart=e.target===modal&&outside(e)});
  modal.addEventListener('click',e=>{if(backdropStart&&e.target===modal&&outside(e))modal.close();backdropStart=false});
  function outside(e){const r=modal.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}
  modal.addEventListener('close',()=>{document.documentElement.classList.remove('contact-modal-open');if(opener?.isConnected)opener.focus({preventScroll:true})});
  document.addEventListener('click',e=>{
    const link=e.target.closest('[data-contact-open], a[href="#contacto"]');if(!link)return;
    e.preventDefault();window.HSContact.open({interest:link.dataset.interest});
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();const data=new FormData(form);
    const body=`Nombre: ${data.get('name')}\nCorreo: ${data.get('email')}\nInterés: ${data.get('interest')}\n\n${data.get('message')||''}`;
    location.href='mailto:info@hsinvestmentsgroup.com?subject='+encodeURIComponent('Consulta HS Investments — '+data.get('interest'))+'&body='+encodeURIComponent(body);
    modal.querySelector('.contact-modal-status').textContent='Completa el envío en tu aplicación de correo. Si no se abre, escribe a info@hsinvestmentsgroup.com.';
  });
})();
