'use strict';
const assert=require('node:assert/strict');
const {eligible,record,getTotal,BROWSER_KEY}=require('../visit-counter');
const {normalize,demoData}=require('../analytics');
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
(async()=>{
 const loc=new URL('https://uns-1.github.io/UNS/');
 assert.equal(eligible(loc,false,false),true);
 for(const l of ['https://uns-next-preview.nexus-ai-tec-2735.chatgpt.site/','https://uns-1.github.io/other/','https://uns-1.github.io/UNS/?familyDemo=1'])assert.equal(eligible(new URL(l),false,false),false);
 assert.equal(eligible(loc,true,false),false);assert.equal(eligible(loc,false,true),false);
 const calls=[],browserStorage=store();
 const env={location:loc,demo:false,webdriver:false,config:{url:'https://unit-test.example',key:'public-key-test'},visibility:()=> 'visible',storage:store(),browserStorage,fetch:async(u,o)=>{calls.push([u,o]);return {ok:true}}};
 assert.equal(await record(env),true);assert.equal(await record(env),true);assert.equal(calls.length,2);
 assert.deepEqual(JSON.parse(calls[0][1].body),{is_first_browser:true});assert.equal(calls[0][1].credentials,'omit');assert.equal(calls[0][1].referrerPolicy,'no-referrer');
 assert.equal(await record({...env,storage:store()}),true);assert.deepEqual(JSON.parse(calls[2][1].body),{is_first_browser:false});
 const fresh={...env,storage:store(),browserStorage:store(),fetch:async()=>({ok:false})};
 assert.equal(await record(fresh),false);assert.equal(fresh.browserStorage.getItem(BROWSER_KEY),null);
 assert.equal(await record({...env,storage:store(),visibility:()=> 'hidden'}),false);
 // Runtime installs one attempt per loaded document; a fresh page load calls record again.
 assert.equal(await record({...env,storage:store()}),true);
 assert.deepEqual(JSON.parse(calls.at(-1)[1].body),{is_first_browser:false});
 assert.deepEqual(await getTotal({...env,location:new URL('https://uns-next-preview.nexus-ai-tec-2735.chatgpt.site/'),config:{url:'https://uns-preview.invalid'}}),{total:126,demo:true});
 let called=false;assert.deepEqual(await getTotal({...env,fetch:async(u,o)=>{called=true;assert.ok(u.endsWith('/uns_visit_total'));assert.equal(o.body,'{}');return {ok:true,json:async()=>37}}}),{total:37,demo:false});assert.ok(called);
 assert.deepEqual(await getTotal({...env,fetch:async()=>({ok:true,json:async()=>null})}),{total:null,demo:false});
 const d=normalize(demoData());assert.equal(d.total,d.days.reduce((s,x)=>s+x.visits,0));assert.equal(d.last7,d.days.slice(-7).reduce((s,x)=>s+x.visits,0));assert.ok(d.browsers<=d.total);
 console.log('Visit metrics tests passed');
})().catch(e=>{console.error(e);process.exit(1)});
