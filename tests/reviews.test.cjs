const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../dist/reviews.js'),'utf8');

// DOM mínimo y reloj controlado para probar el carrusel sin demoras reales.
function element(children={}){
  const listeners={},attrs={};
  return {
    dataset:{},children:[],querySelector:s=>children[s],
    querySelectorAll:s=>children[s],append(el){this.children.push(el)},
    addEventListener:(k,fn)=>listeners[k]=fn,emit:(k,e={})=>listeners[k](e),
    setAttribute:(k,v)=>attrs[k]=v,getAttribute:k=>attrs[k],
    toggleAttribute:(k,on)=>attrs[k]=on,focus(){},setPointerCapture(){}
  };
}
function setup(reduce=false){
  const figures=Array.from({length:4},(_,i)=>element({figcaption:{textContent:'Autor '+i},blockquote:{textContent:'Opinión '+i}}));
  const list=element({figure:figures}),prev=element(),next=element(),play=element(),dots=element(),status=element();
  const controls=element({'.review-prev':prev,'.review-next':next,'.review-play':play,'.review-dots':dots});
  const gallery=element({'.quotes':list,'.review-controls':controls,'.review-status':status});
  const document=element({'.review-gallery':gallery}),motion=element();
  motion.matches=reduce;
  document.createElement=()=>element();
  let tick=null,observe;
  class IntersectionObserver{constructor(fn){observe=fn}observe(){}}
  vm.runInNewContext(source,{document,window:{IntersectionObserver},IntersectionObserver,matchMedia:()=>motion,
    setTimeout(fn,delay){assert.equal(delay,8000);tick=fn;return 1},clearTimeout(){tick=null}});
  return {gallery,controls,list,motion,document,play,prev,next,dots:dots.children,status,
    active:()=>figures.findIndex(f=>f.getAttribute('aria-hidden')==='false'),
    visible:ratio=>observe([{intersectionRatio:ratio}]),running:()=>!!tick,advance:()=>tick()};
}
test('Rota solo mientras la sección y la pestaña son visibles',()=>{
  const s=setup();
  assert.equal(s.running(),false);s.visible(1);s.advance();assert.equal(s.active(),1);
  s.visible(.2);assert.equal(s.running(),false);
  s.visible(1);s.document.hidden=true;s.document.emit('visibilitychange');assert.equal(s.running(),false);
  assert.equal(s.status.textContent,'');
});
test('Respeta el movimiento reducido y la pausa manual',()=>{
  const s=setup(true);s.visible(1);assert.equal(s.running(),false);
  s.play.emit('click');s.advance();assert.equal(s.active(),1);
  s.play.emit('click');s.visible(1);assert.equal(s.running(),false);
});
test('Navegación circular y selección por nombre sin avance automático',()=>{
  const s=setup();s.visible(1);s.prev.emit('click');assert.equal(s.active(),3);
  s.next.emit('click');assert.equal(s.active(),0);s.dots[2].emit('click');
  assert.equal(s.active(),2);assert.equal(s.running(),false);
  assert.match(s.status.textContent,/Autor 2.*Opinión 2/);
});
test('Teclado: flechas, Inicio y Fin',()=>{
  const s=setup();
  for(const [key,expected] of [['End',3],['ArrowRight',0],['ArrowLeft',3],['Home',0]]){
    s.controls.emit('keydown',{key,preventDefault(){},target:s.prev});
    assert.equal(s.active(),expected);
  }
});
test('Los gestos horizontales cambian de reseña, los verticales y breves se ignoran',()=>{
  const s=setup();
  function swipe(x,y){
    s.list.emit('pointerdown',{pointerId:1,pointerType:'touch',isPrimary:true,clientX:150,clientY:100});
    s.list.emit('pointerup',{pointerId:1,clientX:150+x,clientY:100+y});
  }
  swipe(60,140);swipe(-12,0);assert.equal(s.active(),0);
  swipe(-85,8);assert.equal(s.active(),1);swipe(87,0);assert.equal(s.active(),0);
});
test('Detiene la rotación mientras se lee con el puntero encima',()=>{
  const s=setup();s.visible(1);s.gallery.emit('pointerenter',{pointerType:'mouse'});
  assert.equal(s.running(),false);s.gallery.emit('pointerleave');assert.equal(s.running(),true);
  s.motion.matches=true;s.motion.emit('change');assert.equal(s.running(),false);
});
