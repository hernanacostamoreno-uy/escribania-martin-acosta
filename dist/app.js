'use strict';
const form = document.getElementById('consulta-form');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const nombre = form.elements.nombre.value.trim();
  const consulta = form.elements.consulta.value.trim();
  if (!nombre || !consulta) {
    document.getElementById('form-status').textContent = 'Complete su nombre y una breve consulta antes de continuar.';
    (!nombre ? form.elements.nombre : form.elements.consulta).focus();
    return;
  }
  if (intro && consulta===intro.trim()) {
    document.getElementById('form-status').textContent='Agregue los detalles de su consulta antes de continuar.';
    message.focus();
    return;
  }
  const texto = `Hola, Martín. Mi nombre es ${nombre}.\n\n${consulta}`;
  const canal = event.submitter?.value || 'whatsapp';
  const url = canal === 'email'
    ? `mailto:martinacosta@vera.com.uy?subject=${encodeURIComponent('Consulta notarial — ' + nombre)}&body=${encodeURIComponent(texto)}`
    : `https://wa.me/59899872864?text=${encodeURIComponent(texto)}`;
  if (canal === 'email') {
    window.location.href = url;
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  document.getElementById('form-status').textContent = canal === 'email'
    ? 'Revise y envíe el mensaje en su aplicación de correo. Si no se abre, puede escribir a martinacosta@vera.com.uy.'
    : 'Revise y envíe el mensaje en WhatsApp.';
});

const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
function toggleNav(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('visible', open);
}
menu.onclick = () => toggleNav(!nav.classList.contains('visible'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleNav(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('visible')) {toggleNav(false);menu.focus()}
});
const links = [...nav.querySelectorAll('a')];
function selection(){
  let current = links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top <= 140).pop() || links[0];
  if (innerHeight+scrollY >= document.documentElement.scrollHeight-3) current = links[links.length-1];
  for (const a of links) {
    if(a === current) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',selection,{passive:true});
selection();
const photo=document.querySelector('dialog');
document.querySelector('.facade').onclick=()=>photo.showModal();
photo.querySelector('button').onclick=()=>photo.close();
photo.addEventListener('click',e=>{if(e.target===photo) photo.close()});
const copyBtn=document.querySelector('#copy');
const copyLabel=copyBtn.querySelector('span');
copyLabel.setAttribute('aria-live','polite');
let timer;
copyBtn.onclick=async()=>{
  const address='19 de Abril 181 bis, esquina Batlle y Ordóñez, Rocha, Uruguay';
  try{
    await navigator.clipboard.writeText(address);
    copyLabel.textContent='Dirección copiada';
  }catch{
    const range=document.createRange();
    range.selectNodeContents(document.querySelector('address span'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    copyLabel.textContent=document.execCommand('copy')?'Dirección copiada':'Copie la selección';
  }
  clearTimeout(timer);
  timer=setTimeout(()=>copyLabel.textContent='Copiar dirección',2600);
};
form.hidden=false;

const message=form.elements.consulta;
const topics=[...form.querySelectorAll('[data-intro]')];
let intro='';
for (const topic of topics) {
  topic.setAttribute('aria-pressed','false');
  topic.onclick=()=>{
    const body=intro && message.value.startsWith(intro) ? message.value.slice(intro.length) : message.value;
    const next=intro===topic.dataset.intro?'':topic.dataset.intro;
    if ((next+body).length>message.maxLength) {
      document.getElementById('form-status').textContent='Acorte el mensaje para agregar una introducción.';
      return;
    }
    intro=next;
    message.value=intro+body;
    message.dispatchEvent(new Event('input'));
    message.focus();
    message.setSelectionRange(message.value.length,message.value.length);
  };
}
message.addEventListener('input',()=>{
  if(!message.value.startsWith(intro)) intro='';
  for (const topic of topics) topic.setAttribute('aria-pressed',String(topic.dataset.intro===intro));
  document.getElementById('form-status').textContent='';
});
const signature=document.querySelector('#initials');
const pen=document.querySelector('#pen');
const strokes=[...signature.querySelectorAll('path')].map(path=>{
  const length=path.getTotalLength();
  path.style.strokeDasharray=length+' '+length;
  return {path,length,duration:Number(path.dataset.ms),start:path.getPointAtLength(0),end:path.getPointAtLength(length)};
});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let frame;
function pose(x,y,lift=0,tilt=0){
  pen.setAttribute('transform','translate('+x+' '+(y-lift)+') rotate('+tilt+')');
}
function finish(){
  cancelAnimationFrame(frame);
  for(const {path} of strokes) {
    path.style.strokeDashoffset=0;
    path.style.opacity=1;
  }
  pose(184,-38,0,4);
}
function sign(){
  if(reduced.matches || document.hidden){finish();return}
  cancelAnimationFrame(frame);
  const last=strokes[strokes.length-1].end;
  const startTime=performance.now()+300;
  function draw(now){
    let elapsed=Math.max(0,now-startTime);
    for(let i=0;i<strokes.length;i++){
      const {path,length,end,duration}=strokes[i];
      const progress=Math.min(1,Math.max(0,elapsed/duration));
      const fraction=progress-.55*Math.sin(2*Math.PI*progress)/(2*Math.PI);
      path.style.opacity=progress>0 ? 1 : 0;
      path.style.strokeDashoffset=length*(1-fraction);
      if(elapsed>=0 && elapsed<duration){
        const point=path.getPointAtLength(fraction*length);
        pose(point.x,point.y,0,1.9*Math.sin(progress*2*Math.PI));
      }
      elapsed-=duration;
      if(i<strokes.length-1){
        const next=strokes[i+1].start;
        const distance=Math.hypot(next.x-end.x,next.y-end.y);
        const gap=distance===0 ? 0 : Math.min(300,95+distance*.58);
        if(elapsed>=0 && elapsed<gap){
          const t=elapsed/gap;
          const lift=Math.sin(t*Math.PI);
          const u=t*t*(3-2*t);
          pose(end.x+(next.x-end.x)*u,end.y+(next.y-end.y)*u,32*lift,-2.8*lift);
        }
        elapsed-=gap;
      }
    }
    // Lift the nib and park above the initials so the full flourish remains legible.
    if(elapsed>=0){
      const t=Math.min(1,elapsed/680);
      const u=t*t*(3-2*t);
      pose(last.x+(184-last.x)*u,last.y+(-38-last.y)*u,64*Math.sin(Math.PI*u),4*u);
    }
    if(elapsed<680) frame=requestAnimationFrame(draw);
    else finish();
  }
  draw(performance.now());
}
if(!reduced.matches){
  for(const {path,length} of strokes) {
    path.style.strokeDashoffset=length;
    path.style.opacity=0;
  }
  pose(strokes[0].start.x,strokes[0].start.y);
}
// Only the pen image needs to be ready before the first stroke.
const penImage=new Image();
penImage.onload=sign;
penImage.onerror=()=>{pen.style.display='none'; finish()};
penImage.src=pen.querySelector('image').getAttribute('href');
if(reduced.addEventListener)reduced.addEventListener('change',finish);
else reduced.addListener(finish);
let replay;
document.querySelectorAll('a[href="#inicio"]').forEach(link=>link.addEventListener('click',()=>{
  clearTimeout(replay);
  replay=setTimeout(sign,320);
}));


const appointment = document.querySelector('#appointment');
const dayInput = document.querySelector('#day');
const slot = document.querySelector('#slot');
const hint = document.querySelector('#hint');
function officeSlots(date,now){
  const hours=officeHours(date);
  const times=[];
  for(const [start,end] of hours) for(let i=start;i<end;i+=30){
    const time=String(Math.floor(i/60)).padStart(2,'0')+':'+String(i%60).padStart(2,'0');
    if(date+' '+time>now)times.push(time);
  }
  return times;
}
function refreshAgenda(){
  const now=uruguayNow();
  const today=now.slice(0,10);
  dayInput.min=today;
  const summer=Number(today.slice(5,7))<=2;
  document.querySelector('#summer').classList.toggle('current',summer);
  document.querySelector('#winter').classList.toggle('current',!summer);
  const date=dayInput.value, previous=slot.value;
  const times=date?officeSlots(date,now):[];
  slot.replaceChildren(new Option(date?'Elija una hora':'Elija la fecha',''));
  for(const t of times)slot.add(new Option(t,t));
  slot.disabled=!times.length;
  if(times.includes(previous))slot.value=previous;
  const label=date?new Intl.DateTimeFormat('es-UY',{weekday:'long',day:'numeric',month:'long',timeZone:'America/Montevideo'}).format(new Date(date+'T12:00:00Z'))+' · ':'';
  hint.textContent=label+(!date?'':date<today?'Elija una fecha de hoy en adelante.':!times.length?'Sin horarios para ese día. Elija otra fecha.':Number(date.slice(5,7))<=2?'Horario de verano':'Horario de invierno');
}
dayInput.addEventListener('input',refreshAgenda);
window.addEventListener('pageshow',refreshAgenda);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshAgenda()});
refreshAgenda();
appointment.hidden=false;
appointment.addEventListener('submit',event=>{
  event.preventDefault();
  refreshAgenda();
  if(!slot.value){if(slot.disabled)dayInput.focus();else slot.focus();return}
  const name=document.querySelector('#visitor').value.trim();
  if(!name){document.querySelector('#visitor').focus();return}
  const topic=document.querySelector('#reason').value.trim();
  const when=dayInput.value.split('-').reverse().join('/')+' a las '+slot.value;
  const body=encodeURIComponent('Hola, Martín. Soy '+name+'. Quisiera solicitar una entrevista el '+when+' en el escritorio de Rocha.'+(topic?' Motivo: '+topic+'.':'')+' ¿Podría confirmarme la disponibilidad?');
  if(event.submitter?.value==='email')location.href='mailto:martinacosta@vera.com.uy?subject=Solicitud%20de%20entrevista&body='+body;
  else window.open('https://wa.me/59899872864?text='+body,'_blank','noopener,noreferrer');
  document.querySelector('#confirmation').textContent='Envíe el mensaje desde la aplicación y espere la confirmación de Martín.';
});

const business=document.querySelector('#business'),share=document.querySelector('#share');
const cardText=['Martín Acosta · Escribano público','+59899872864','martinacosta@vera.com.uy','19 de Abril 181 bis, esquina Batlle y Ordóñez, Rocha, Uruguay','https://maps.app.goo.gl/gExW9oX9BjyDyDLi7'].join('\n');
const feedback=business.querySelector('output');
document.querySelectorAll('.show-card').forEach(b=>b.onclick=()=>{
  feedback.textContent='';
  business.showModal();
});
business.querySelector('.dismiss').onclick=()=>business.close();
business.onclick=e=>{if(e.target===business && !business.matches(':hover'))business.close()};
if(!navigator.share)share.textContent='Copiar datos';
share.onclick=async()=>{
  try{
    if(navigator.share){
      await navigator.share({title:'Martín Acosta',text:cardText});
      return;
    }
    await navigator.clipboard.writeText(cardText);
    feedback.textContent='Datos copiados';
  }catch(e){
    if(e.name==='AbortError')return;
    feedback.textContent=cardText;
    const range=document.createRange();
    range.selectNodeContents(feedback);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    if(document.execCommand('copy'))feedback.textContent='Datos copiados';
  }
};
if(!reduced.matches && 'IntersectionObserver' in window){
  const animate=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      const el=entry.target;
      el.classList.add('arrived');
      animate.unobserve(el);
    }
  },{threshold:.08});
  document.querySelectorAll('.plan,.cards>* , .quotes figure').forEach((el,i)=>{
    el.style.setProperty('--lag',((i-1)%4)*65+'ms');
    animate.observe(el);
  });
}

const district=document.querySelector('#neighborhood');
const controls=document.querySelector('.scale-controls');
const [closer,farther]=controls.querySelectorAll('button');
const scales=[.68,.84,1,1.2,1.45];
let zoomLevel=2;
function scaleDistrict(change){
  zoomLevel=Math.max(0,Math.min(scales.length-1,zoomLevel+change));
  district.style.transform='scale('+scales[zoomLevel]+')';
  closer.disabled=zoomLevel===scales.length-1;
  farther.disabled=zoomLevel===0;
}
closer.onclick=()=>scaleDistrict(1);
farther.onclick=()=>scaleDistrict(-1);
controls.hidden=false;
