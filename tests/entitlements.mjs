import test from 'node:test';
import assert from 'node:assert/strict';
import {reconcile} from '../tools/entitlements.mjs';
test('simulated store purchase, retry after acknowledgement failure and restore',async()=>{
 const ids=new Set();let gems=0;
 const ledger={grantOnce(a,id,p,n){if(ids.has(id))return false;ids.add(id);gems+=n;return true}};
 const receipt={state:'PURCHASED',app:'com.wahjstudio.wahj',id:'fixture',account:'a',product:'twilight_guardian'};
 const mock={purchase:()=>receipt,restore:()=>receipt,verify:r=>r,acknowledge:()=>{}};
 const call=(provider,op='purchase')=>reconcile(provider,ledger,'a',op);
 assert.equal(await call(null),'disabled');
 assert.equal(await call({...mock,restore:()=>null},'restore'),'empty');
 for(const state of ['PENDING','CANCELED','FAILED'])assert.equal(await call({...mock,purchase:()=>({state})}),state==='PENDING'?'pending':'declined');
 for(const bad of [{revoked:true},{account:'b'},{product:'x'},{app:'x'}])assert.equal(await call({...mock,verify:()=>({...receipt,...bad})}),'invalid');
 assert.equal(await call({...mock,verify(){throw Error('offline')}}),'retry');
 assert.equal(gems,0);
 assert.equal(await call(mock),'granted');
 assert.equal(await call({...mock,acknowledge(){throw Error('offline')}}),'retry');
 assert.equal(await call(mock,'restore'),'restored');assert.equal(gems,500);
});
