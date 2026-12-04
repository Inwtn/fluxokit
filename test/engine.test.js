import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seed,validate,move,begin,decide} from '../src/engine.js';
test('valida o exemplo e impede ordem inválida',()=>{
 assert.deepEqual(validate(seed),[]);
 assert.equal(begin(move(seed,0,2)),null);
 assert.equal(begin(seed.filter(s=>s.kind!=='Aprovação')),null);
 assert.equal(begin([...seed,seed[3]]),null);
});
test('reordena sem modificar o original',()=>{
 const moved=move(seed,2,1);
 assert.deepEqual(moved.map(s=>s.id),['request','finance','fiscal','finish']);
 assert.equal(seed[1].id,'fiscal');
});
test('simula aprovação e conclui com histórico completo',()=>{
 const run=begin(seed);
 assert.notEqual(run.steps,seed);
 const done=decide(decide(run,true),true);
 assert.equal(done.status,'complete');
 assert.deepEqual(done.history.map(e=>e.action),['Solicitação aberta','Aprovado','Aprovado','Fluxo concluído']);
 assert.strictEqual(decide(done,true),done);
});
test('rejeição requer justificativa e encerra a simulação',()=>{
 const run=begin(seed);
 assert.strictEqual(decide(run,false,'   '),run);
 const failed=decide(run,false,'  Nota divergente  ');
 assert.equal(failed.status,'rejected');
 assert.equal(failed.history.at(-1).reason,'Nota divergente');
 assert.strictEqual(decide(failed,true),failed);
});
