'use strict';
const localTime = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Montevideo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function uruguayNow(date=new Date()){
  const parts={};
  for(const part of localTime.formatToParts(date))parts[part.type]=part.value;
  return parts.year+'-'+parts.month+'-'+parts.day+' '+(parts.hour==='24'?'00':parts.hour)+':'+parts.minute;
}
const closures=new Set(); // Fechas excepcionales confirmadas, AAAA-MM-DD.
function officeHours(date){
  if(closures.has(date))return [];
  const day=new Date(date+'T12:00:00Z').getUTCDay();
  const summer=Number(date.slice(5,7))<=2;
  if(!day || day>5 || (summer && day===5)) return [];
  return summer?[[510,810]]:day===5?[[540,720]]:[[540,720],[840,1080]];
}
function availability(now){
  const date=now.slice(0,10);
  const minutes=Number(now.slice(11,13))*60+Number(now.slice(14,16));
  const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const hours=officeHours(date);
  for(const [i,[start,end]] of hours.entries()){
    if(minutes<start)return i?['pause','Pausa de mediodía · Reabre a las '+clock(start)]:['closed','Cerrado · Abre hoy a las '+clock(start)];
    if(minutes<end)return ['open','Abierto ahora · Hasta las '+clock(end)];
  }
  const next=new Date(date+'T12:00:00Z');
  for(let i=1;i<=60;i++){
    next.setUTCDate(next.getUTCDate()+1);
    const upcoming=officeHours(next.toISOString().slice(0,10));
    if(upcoming.length){
      const label=i===1?'mañana':'el '+next.toLocaleDateString('es-UY',{weekday:'long',...(i>=7?{day:'numeric',month:'long'}:{}),timeZone:'UTC'});
      return ['closed','Cerrado · Abre '+label+' a las '+clock(upcoming[0][0])];
    }
  }
  return ['closed','Cerrado · Consulte los horarios'];
}
function updateOffice(){
  const [status,label]=availability(uruguayNow());
  document.querySelectorAll('.live').forEach(el=>{
    el.hidden=false;
    el.dataset.state=status;
    if(el.classList.contains('mobile-hours')){
      const [title,detail]=label.split(' · ');
      el.querySelector('strong').textContent=status==='pause'?'En pausa':title;
      el.querySelector('span').textContent=detail.length>16?'Ver horarios':detail;
      el.setAttribute('aria-label',label+'. Ver horarios de atención');
    }else el.textContent=label;
    el.title='Horario habitual de Uruguay. Puede variar en feriados.';
  });
}
updateOffice();
setInterval(updateOffice,15000);
window.addEventListener('pageshow',updateOffice);
document.addEventListener('visibilitychange',updateOffice);

