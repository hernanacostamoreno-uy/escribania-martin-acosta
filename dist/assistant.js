'use strict';
const Tramitador = (() => {
  const topics = [
    {name:'Compraventa de inmuebles',short:'Inmuebles',question:'¿Qué operación está considerando?',options:['Comprar','Vender','Reservar o consultar antes de decidir','Otra situación / no estoy seguro'],context:'Localidad o zona del inmueble y tipo de propiedad (casa, terreno o apartamento).',prepare:['Tipo de inmueble y localidad','Si ya existe un acuerdo o una reserva','Dudas sobre la operación y los documentos que tiene']},
    {name:'Títulos de automotores',short:'Vehículos',question:'¿Qué necesita hacer con el vehículo?',options:['Comprar un vehículo','Vender un vehículo','Consultar un título o cambio de titularidad','Otra situación / no estoy seguro'],context:'Tipo de vehículo y si ya existe una compraventa acordada.',prepare:['Tipo de vehículo','Situación de la compraventa o titularidad','Qué documentación tiene actualmente']},
    {name:'Trámites sucesorios',short:'Sucesiones',question:'¿En qué etapa está la consulta?',options:['Quiero iniciar una sucesión','Ya hay una sucesión iniciada','Quiero consultar antes de comenzar','Otra situación / no estoy seguro'],context:'Si hay un trámite previo y qué desea consultar. Puede omitir datos familiares.',prepare:['Si el trámite ya se inició','Si existen bienes sobre los que necesita orientación','Qué información o documentación tiene disponible']},
    {name:'Poderes y autorizaciones',short:'Poderes',question:'¿Qué gestión desea delegar?',options:['Otorgar un poder o autorización','Consultar un poder ya existente','Revocar o modificar un poder','Otra situación / no estoy seguro'],context:'Finalidad de la gestión y organismo o entidad donde se presentará.',prepare:['Finalidad del poder o autorización','Lugar donde se utilizará','Si ya cuenta con un documento relacionado']},
    {name:'Certificaciones de firmas',short:'Firmas',question:'¿Qué tipo de documento necesita certificar?',options:['Documento particular','Documento comercial','Documento para presentar ante una entidad','Otra situación / no estoy seguro'],context:'Tipo de documento, número de firmantes y destino.',prepare:['Tipo de documento','Cantidad de personas que firmarán','Entidad o lugar de presentación']},
    {name:'Contratos de arrendamiento',short:'Arrendamientos',question:'¿Cuál es su situación?',options:['Soy propietario','Soy inquilino','Quiero revisar un contrato','Otra situación / no estoy seguro'],context:'Tipo de inmueble y si necesita preparar o revisar un contrato.',prepare:['Tipo de inmueble','Si ya tiene un borrador o acuerdo','Dudas que desea plantear sobre el contrato']},
    {name:'Sociedades comerciales',short:'Sociedades',question:'¿Qué necesita consultar?',options:['Constituir una sociedad','Modificar una sociedad existente','Consultar documentación societaria','Otra situación / no estoy seguro'],context:'Si la empresa ya existe y qué gestión desea realizar.',prepare:['Si la sociedad ya existe','Tipo de gestión que tiene en mente','Qué documentos o antecedentes tiene disponibles']},
    {name:'Otra consulta notarial',short:'Otra consulta',question:'¿Qué desea consultar?',options:['Quiero orientación sobre un trámite','Quiero coordinar una entrevista','Tengo dudas sobre documentación u honorarios','Otra situación / no estoy seguro'],context:'Describa brevemente qué necesita, sin incluir datos sensibles.',prepare:['Descripción general de lo que necesita','Si ya realizó alguna gestión','Preguntas que desea hacerle al escribano']}
  ];
  const message = (i,stage,documentation,notes='')=>{
    const t=topics[i];
    if(!t || !t.options.includes(stage) || !['Tengo documentación','Todavía no tengo documentación','No estoy seguro'].includes(documentation))throw new TypeError('Selección incompleta');
    const extra=String(notes).trim().slice(0,500);
    return ['Hola, Martín. Quisiera realizar una consulta notarial.','','Trámite: '+t.name,'Situación: '+stage,'Documentación: '+documentation,...(extra?['Detalles: '+extra]:[]),'','¿Podría orientarme sobre los próximos pasos, la documentación necesaria y cómo coordinar una consulta?'].join('\n');
  };
  const links = text=>({whatsapp:'https://wa.me/59899872864?text='+encodeURIComponent(text),email:'mailto:martinacosta@vera.com.uy?subject='+encodeURIComponent('Consulta notarial')+'&body='+encodeURIComponent(text)});
  // Solo se propone el tipo de trámite. El mensaje y sus detalles quedan en el asistente.
  function appointmentReason(index,current,previous){
    const topic=topics[index]?.name;
    if(!topic)throw new TypeError('Seleccione un trámite');
    if(current.trim() && current!==previous && current!==topic){
      return {value:current,alternative:topic};
    }
    return {value:topic,alternative:''};
  }
  return {topics,message,links,appointmentReason};
})();
if(typeof module==='object' && module.exports)module.exports=Tramitador;
else {
  const box=document.querySelector('#asistente');
  if(box){
    const $=sel=>box.querySelector(sel), topicGrid=$('.assist-choices'), scenarios=$('#assist-scenarios'), summary=$('#assist-summary'), review=$('#assist-message'), detail=$('#assist-details'), doc=$('#assist-doc'), steps=[...box.querySelectorAll('[data-assist-step]')], panels=[...box.querySelectorAll('[data-assist-panel]')], next=$('#assist-next'), back=$('#assist-back'), progress=$('#assist-progress'), feedback=$('#assist-feedback');
    let index=null,stage='',step=0;
    const reason=document.querySelector('#reason');
    const help=document.querySelector('.reason-help');
    const reasonNote=document.querySelector('#reason-note');
    const useTopic=document.querySelector('#use-topic');
    const confirmation=document.querySelector('#confirmation');
    const initialConfirmation=confirmation.textContent;
    let lastSuggestion='';
    function clearSuggestion(){
      if(lastSuggestion && reason.value===lastSuggestion)reason.value='';
      lastSuggestion='';
      help.hidden=true;
      reasonNote.textContent='';
      useTopic.hidden=true;
    }
    function applyTopic(replace=false){
      const {value,alternative}=Tramitador.appointmentReason(index,replace?'':reason.value,lastSuggestion);
      reason.value=value;
      lastSuggestion=alternative?'':value;
      help.hidden=false;
      reasonNote.textContent=alternative?'Se conservó el motivo que escribió.':'El asistente completó el motivo. Puede editarlo.';
      useTopic.hidden=!alternative;
      useTopic.textContent=alternative?'Usar «'+alternative+'»':'';
      confirmation.textContent=initialConfirmation;
    }
    $('#assist-appointment').addEventListener('click',event=>{
      if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
      if(step===2 && index!==null)applyTopic();
    });
    useTopic.addEventListener('click',()=>{
      applyTopic(true);
      reason.focus();
    });
    reason.addEventListener('input',()=>{
      lastSuggestion='';
      help.hidden=true;
      reasonNote.textContent='';
    });
    function makeChoice(text,handler){
      const button=document.createElement('button');button.type='button';button.className='assist-choice';button.textContent=text;button.setAttribute('aria-pressed','false');button.addEventListener('click',handler);return button;
    }
    Tramitador.topics.forEach((topic,i)=>{
      topicGrid.append(makeChoice(topic.name,()=>choose(i,true)));
    });
    function choose(i,advance){
      if(i!==index){
        clearSuggestion();
        index=i;stage='';doc.value='';detail.value='';
        [...topicGrid.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
        const t=Tramitador.topics[i];
        $('#assist-topic').textContent=t.name;
        $('#assist-question').textContent=t.question;
        $('#assist-context').textContent=t.context;
        scenarios.replaceChildren(...t.options.map(option=>makeChoice(option,()=>{
          stage=option;
          [...scenarios.children].forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===option)));
          updateNext();
        })));
        $('#assist-prepare').replaceChildren(...t.prepare.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
      }
      if(advance)show(1);
    }
    function validMessage(){return review.value.trim().length>0}
    function syncLinks(){
      const l=Tramitador.links(review.value.trim());
      for(const [id,url] of [['#assist-whatsapp',l.whatsapp],['#assist-email',l.email]]){
        const a=$(id);if(validMessage()){a.href=url;a.removeAttribute('aria-disabled');}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true')}
      }
      $('#assist-copy').disabled=!validMessage();
    }
    function updateNext(){next.disabled=step===0?index===null:step===1?!stage||!doc.value:true}
    function show(n,focus=true){
      step=n;
      panels.forEach((p,i)=>p.hidden=i!==n);
      steps.forEach((s,i)=>{s.classList.toggle('is-current',i===n);s.classList.toggle('is-done',i<n);if(i===n)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current')});
      progress.textContent='Paso '+(n+1)+' de 3';
      next.hidden=n!==1;back.hidden=n===0;
      feedback.textContent='';
      if(n===2){
        summary.textContent=Tramitador.topics[index].name+' · '+stage;
        review.value=Tramitador.message(index,stage,doc.value,detail.value);syncLinks();
      }
      updateNext();
      if(focus){const heading=panels[n].querySelector('h3');heading.focus({preventScroll:true});if(heading.getBoundingClientRect().top<90 || heading.getBoundingClientRect().bottom>window.innerHeight-90)heading.scrollIntoView({block:'start',behavior:'auto'});}
    }
    next.addEventListener('click',()=>{if(step===1&&stage&&doc.value)show(2)});
    back.addEventListener('click',()=>show(step-1));
    doc.addEventListener('change',updateNext);
    review.addEventListener('input',syncLinks);
    $('#assist-reset').addEventListener('click',()=>{
      clearSuggestion();
      index=null;stage='';doc.value='';detail.value='';review.value='';[...topicGrid.children].forEach(b=>b.setAttribute('aria-pressed','false'));show(0);
    });
    $('#assist-copy').addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(review.value);feedback.textContent='Consulta copiada.'}
      catch{review.focus();review.select();feedback.textContent='Seleccione Copiar en su dispositivo.'}
    });
    document.querySelectorAll('[data-assist-topic]').forEach(a=>a.addEventListener('click',()=>choose(Number(a.dataset.assistTopic),true)));
    box.querySelector('.assist-app').hidden=false;
    show(0,false);
  }
}
