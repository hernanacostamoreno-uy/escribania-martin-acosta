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

for (const [i,topic] of a.topics.entries()) {
  test('Entrevista con el motivo editable · '+topic.short,()=>{
    assert.deepEqual(a.appointmentReason(i,'',''),{value:topic.name,alternative:''});
    assert.ok(topic.name.length<=180);
  });
}
test('Sugiere el nuevo trámite cuando el anterior era automático',()=>{
  const previous=a.topics[0].name;
  assert.deepEqual(a.appointmentReason(1,previous,previous),{value:a.topics[1].name,alternative:''});
});
test('Preserva el texto manual y ofrece usar el trámite como alternativa',()=>{
  const reason='Mi consulta en Rocha';
  assert.deepEqual(a.appointmentReason(2,reason,''),{value:reason,alternative:a.topics[2].name});
});
test('Ignora espacios y no duplica la sugerencia actual',()=>{
  const expected={value:a.topics[0].name,alternative:''};
  assert.deepEqual(a.appointmentReason(0,'   ',''),expected);
  assert.deepEqual(a.appointmentReason(0,a.topics[0].name,''),expected);
});
test('Requiere un trámite válido para copiar el motivo',()=>{
  for(const value of [null,-1,99])assert.throws(()=>a.appointmentReason(value,'',''),TypeError);
});
