const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/dashboard.html','utf8');
const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), m=>m[1]);
const context={module:{}};
vm.runInNewContext(scripts[0],context);
const {numbers,summary,intervals,cycle,tally,pixels}=context.module.exports;
test('self-contained viewer',()=>{
 assert.equal(scripts.length,2);
 new vm.Script(scripts[1]);
 assert.doesNotMatch(html,/fetch\(|XMLHttpRequest|innerHTML|<script src|https?:\/\/[^ ]+@/);
});
test('CSV validation',()=>{
 assert.equal(summary(numbers('time,value\n1,3\n2,6')).mean,4.5);
 for(const bad of ['a','1,','0,1,2','NaN','1,Infinity'])assert.throws(()=>numbers(bad));
});
test('single point and constant values',()=>{
 assert.equal(summary([0]).max,0);assert.equal(summary([7,7,7]).mean,7);
 assert.throws(()=>summary([]));
});
test('CAN grouping and microsecond resolution',()=>{
 const log='(1793367289.000000) vcan0 0B0#00\n(1793367289.000003) vcan1 0B0#00\n(1793367289.000006) vcan0 0B0#00';
 assert.equal(intervals(log).get('vcan0 · 0B0')[0],0.006);
 assert.throws(()=>intervals(log.split('\n').reverse().join('\n')));
 assert.throws(()=>intervals('broken'));assert.throws(()=>intervals(log.split('\n')[0]));
});
test('simulation boundaries',()=>{
 const x=cycle();assert.equal(x.length,400);assert.equal(x[200],12000);
 assert.equal(x[399],60);assert.equal(x[199],x[201]);
});
test('historical distances',()=>assert.equal(summary([43.91,39.82,31.13,21.40,22.79]).mean.toFixed(2),'31.81'));
test('counts without prototype pollution',()=>{
 const counts=tally('Sent\nSent\n__proto__');assert.equal(counts.get('Sent'),2);
 assert.equal(counts.get('__proto__'),1);assert.throws(()=>tally('name@example.org'));
});
test('image threshold ignores alpha',()=>{
 assert.equal(pixels([0,0,0,0,0,0,0,0],[25,0,0,255,26,0,0,0]),50);
 assert.throws(()=>pixels([],[]));
});

test('bundled data matches the project',()=>{
 const mode = scripts[1].match(/const mode='(\w+)'/)[1];
 const raw = scripts[1].split(',demo=')[1].split(',desc=')[0];
 const data = JSON.parse(raw);
 if(mode==='can'){
   assert.equal(summary([...intervals(data).values()][0]).mean,12.4);
   const log=fs.readFileSync(__dirname+'/candump-2026-10-30_093449.log','utf8');
   const samples=[...intervals(log).values()][0];
   assert.equal(samples.length,999);
   assert.equal(summary(samples).mean.toFixed(3),'2.214');
 }else if(mode==='radar'){
   assert.equal(tally(data).get('Envoyée'),3);
 }else if(mode==='compare'){
   assert.equal(data.length,2);
   for(const [i,pic] of data.entries()){
     const image=Buffer.from(pic.split(',')[1],'base64');
     assert.equal(image.readUInt32BE(16),1366);
     assert.deepEqual(image,fs.readFileSync(__dirname+'/'+['demo_replay.png','demo_replay_action.png'][i]));
   }
 }else if(mode==='distance'){
   assert.equal(summary(data).mean.toFixed(2),'31.81');
 }else{assert.equal(mode,'cycle');assert.equal(summary(cycle()).mean,6000)}
});
