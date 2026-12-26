const {test}=require('node:test');
const assert=require('node:assert/strict');
const a=require('../dist/assistant.js');
for(const [i,t] of a.topics.entries()){
  for(const stage of t.options){
    for(const doc of ['Tengo documentación','Todavía no tengo documentación','No estoy seguro']){
      test(t.short+' / '+stage+' / '+doc,()=>{
        const notes='Consulta con caracteres: á & + ¿?';
        const m=a.message(i,stage,doc,notes), links=a.links(m);
        for(const value of [t.name,stage,doc,notes])assert.ok(m.includes(value));
        const wa=new URL(links.whatsapp), email=new URL(links.email);
        assert.equal(wa.hostname,'wa.me');
        assert.equal(wa.pathname,'/59899872864');
        assert.equal(wa.searchParams.get('text'),m);
        assert.equal(email.pathname,'martinacosta@vera.com.uy');
        assert.equal(email.searchParams.get('body'),m);
      });
    }
  }
}
test('Rechaza selección inválida o incompleta',()=>{
 assert.throws(()=>a.message(99,'x','x'));
 assert.throws(()=>a.message(0,'x','x'));
 assert.throws(()=>a.message(0,a.topics[0].options[0],''));
});
test('Los detalles son opcionales y se limitan a 500 caracteres',()=>{
 const t=a.topics[0];
 assert.ok(!a.message(0,t.options[0],'No estoy seguro','   ').includes('Detalles:'));
 assert.ok(!a.message(0,t.options[0],'No estoy seguro','x'.repeat(501)).includes('x'.repeat(501)));
});
