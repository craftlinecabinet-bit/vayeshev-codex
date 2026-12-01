import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {displayWord,buildQuestions,grade,chooseNext,deadline,validateProgress,validateTimings,newProgress,learnVerse} from '../src/core.ts';
const data=JSON.parse(fs.readFileSync(new URL('../data/data.json',import.meta.url)));
const content=JSON.parse(fs.readFileSync(new URL('../data/content.json',import.meta.url)));
const questions=buildQuestions(data,content);
test('all 129 verses have reading items; choices are unambiguous and no divine name pronunciation quiz',()=>{
 assert.equal(questions.filter(q=>q.type==='read').length,129);
 for(const q of questions){if(q.type!=='read'){assert.ok(q.options.includes(q.correct),q.id);assert.equal(new Set(q.options).size,q.options.length,q.id);assert.ok(q.options.length>=2,q.id);}if(q.wi!==undefined)assert.ok(!data.verses[q.vi].w[q.wi].dv,q.id);}
 for(const t of ['read','trop','vowels','stress','sheva','pattern','next','lookalike','special'])assert.ok(questions.some(q=>q.type===t),t);
});
test('display switches preserve independent marks and written kri',()=>{
 const w=data.verses[0].w[0];assert.equal(displayWord(w,{trop:false,vowels:false}),w.s);
 assert.match(displayWord(w,{trop:false,vowels:true}),/[\u05b0-\u05bc]/);assert.doesNotMatch(displayWord(w,{trop:false,vowels:true}),/[\u0591-\u05af]/);
 assert.match(displayWord(w,{trop:true,vowels:false}),/[\u0591-\u05af]/);assert.doesNotMatch(displayWord(w,{trop:true,vowels:false}),/[\u05b0-\u05bc]/);
 const kri=data.verses.flatMap(v=>v.w).find(w=>w.kk);assert.equal(displayWord(kri,{trop:false,vowels:false}),kri.s);
});
test('miss returns in 1–2 minutes; two clean successes required before spacing',()=>{
 const now=Date.parse('2026-11-30T15:00:00Z');let s=grade(undefined,false,now,false,10000,()=>.5);assert.ok(s.due-now>=60000&&s.due-now<=120000);assert.equal(s.recovery,2);
 s=grade(s,true,now+100000,false,10000,()=>.5);assert.equal(s.recovery,1);assert.ok(s.due-(now+100000)<=120000);
 s=grade(s,true,now+200000,false,10000,()=>.5);assert.equal(s.recovery,0);assert.equal(s.streak,1);assert.ok(s.due-(now+200000)<=660000);
});
test('peeking cannot count as clean mastery and deadline is Friday 11am New York',()=>{
 const now=Date.parse('2026-12-04T15:59:50Z');assert.equal(new Date(deadline).toISOString(),'2026-12-04T16:00:00.000Z');
 let s=grade(undefined,true,now,true,2000,()=>.5);assert.equal(s.streak,0);assert.ok(s.due<=deadline);
 s=grade({...s,streak:5},true,now,false,1000,()=>1);assert.ok(s.due<=deadline);
});
test('scheduler excludes previous two verses and prefers missed due items',()=>{
 const now=Date.parse('2026-11-30T15:00:00Z');const p=newProgress();[0,1,2,3].forEach(vi=>learnVerse(p,vi,questions,now));
 p.recent=[0,1];p.lastType='trop';const q=chooseNext(questions,p,now+100000,()=>.5);assert.ok(q);assert.ok(![0,1].includes(q.vi));
 const only=questions.filter(q=>q.vi===0);assert.equal(chooseNext(only,p,now+100000,()=>.5),null);
});
test('backup rejects malformed state and never grants unchecked timings checked status',()=>{
 assert.throws(()=>validateProgress({schema:1,items:{bad:{due:'tomorrow'}}},questions));
 assert.throws(()=>validateProgress({...newProgress(),learned:{'999':true}},questions));
 assert.deepEqual(validateProgress(JSON.parse(JSON.stringify(newProgress())),questions),newProgress());
 assert.throws(()=>validateTimings({version:1,aliyos:{'1':{duration:174,pesukim:[{vi:0,start:9,end:3,words:[],checked:true}]}}},data));
});
test('practice mix introduces new material and escapes a one-verse review queue',async()=>{
 const {chooseActivity}=await import('../src/core.ts');const p=newProgress();const now=Date.parse('2026-11-30T15:00:00Z');learnVerse(p,0,questions,now);p.recent=[0];assert.equal(chooseActivity(questions,p,now,129).kind,'learn');p.recent=[];p.reviewRun=8;assert.equal(chooseActivity(questions,p,now,129).kind,'learn');p.reviewRun=0;learnVerse(p,1,questions,now);learnVerse(p,2,questions,now);p.recent=[0,1];const a=chooseActivity(questions,p,now,129);assert.equal(a.kind,'review');assert.equal(a.question.vi,2);
});
test('slow correct answers never push ease below minimum',()=>{let s=grade(undefined,false,Date.parse('2026-11-30T15:00:00Z'));s.ease=1.3;s.recovery=0;assert.equal(grade(s,true,s.last+90000,false,30000).ease,1.3);});
test('timing nudges move a shared boundary without overlap or retaining a stale approval',async()=>{
 const {adjustTimings}=await import('../src/core.ts');const times=JSON.parse(fs.readFileSync(new URL('../data/timings.json',import.meta.url)));const a=times.aliyos[1].pesukim;a[1].checked=true;const next=adjustTimings(times,data,0,a[0].start,a[0].end+.2,false);assert.equal(next.aliyos[1].pesukim[0].end,next.aliyos[1].pesukim[1].start);assert.equal(next.aliyos[1].pesukim[1].checked,false);assert.equal(times.aliyos[1].pesukim[1].checked,true);assert.throws(()=>adjustTimings(times,data,0,-1,10,false));
});
test('no bridge when everything is future-due; Friday uses ungraded bridges to unblock small queues',async()=>{
 const {chooseActivity}=await import('../src/core.ts');const now=Date.parse('2026-12-04T10:00:00-05:00'),p=newProgress();[0,1].forEach(vi=>learnVerse(p,vi,questions,now));p.recent=[0,1];let a=chooseActivity(questions,p,now,129);assert.equal(a.kind,'bridge');assert.ok(!p.recent.includes(a.question.vi));p.recent=[1,a.question.vi];a=chooseActivity(questions,p,now,129);assert.equal(a.kind,'review');for(const i of Object.values(p.items))i.due=now+3600000;assert.equal(chooseActivity(questions,p,now,129).kind,'wait');
});
test('faster speeds survive backup restore and old slower settings migrate without losing progress',()=>{
 for(const speed of [1,1.5,2,2.5,3]){const p=newProgress();p.settings.speed=speed;p.reviews=12;assert.equal(validateProgress(p,questions).settings.speed,speed);}
 for(const speed of [.7,.85]){const p=newProgress();p.settings.speed=speed;p.reviews=12;const restored=validateProgress(p,questions);assert.equal(restored.settings.speed,1);assert.equal(restored.reviews,12);assert.equal(p.settings.speed,speed);}
 const p=newProgress();p.settings.speed=10;assert.throws(()=>validateProgress(p,questions));
});
