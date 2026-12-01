export type Word={p:string;s:string;t:string;tr:string;st:number;ns:number;sh?:[number,number,number,string][];dx?:string[];dv?:number;hv?:number;kk?:number;lg?:number;pq?:number};
export type Verse={b:string;c:number;v:number;a:number;brk:string|null;w:Word[]};
export type Data={verses:Verse[];meta:{aliyos:{n:number;name:string;heb:string;book:string;from:string;to:string}[];trop:Record<string,{name:string;heb:string;lvl:number}>};traps:{sk:string;k:string;f:{n:string;at:number[][]}[]}[]};
export type Display={trop:boolean;vowels:boolean};
export type Question={id:string;vi:number;wi?:number;type:string;prompt:string;options:string[];correct:string;explanation:string};
export type Item={due:number;streak:number;recovery:number;misses:number;right:number;ease:number;last:number};
export type Progress={schema:1;reviewRun?:number;items:Record<string,Item>;learned:Record<string,boolean>;displays:Record<string,Display>;trouble:Record<string,boolean>;recent:number[];lastType:string;reviews:number;lastVerse:number;daily:Record<string,{right:number;wrong:number}>;settings:{cholam:string;defaultMode:string;speed:number;colors:boolean;names:boolean;transliteration:boolean;repeat:boolean}};
export type Timing={vi:number;start:number;end:number;words:number[][];checked:boolean;wordsChecked?:boolean;confidence?:number};
export type Timings={version:number;method?:string;aliyos:Record<string,{shiur:number;duration:number;introEnd:number;pesukim:Timing[]}>};
export const deadline=Date.parse('2026-12-04T11:00:00-05:00');
export const stripTrop=(s:string)=>s.replace(/[\u0591-\u05af\u05bd\u05c0\u05c3]/g,'');
export const stripVowels=(s:string)=>s.replace(/[\u05b0-\u05bc\u05c1\u05c2\u05c7]/g,'');
export const letters=(s:string)=>s.replace(/[^א-ת]/g,'');
export const ref=(v:Verse)=>`${v.c}:${v.v}`;
export function displayWord(w:Word,d:Display){if(!d.trop&&!d.vowels)return w.s;return d.trop?(d.vowels?w.p:stripVowels(w.p)):(d.vowels?stripTrop(w.p):w.s);}
export function transliteration(w:Word,cholam:string){return w.dv?'':w.tr.replace(/ō/g,cholam||'o');}
export function newProgress():Progress{return {schema:1,items:{},learned:{},displays:{},trouble:{},recent:[],lastType:'',reviews:0,lastVerse:0,daily:{},settings:{cholam:'',defaultMode:'all',speed:1,colors:true,names:false,transliteration:false,repeat:false}};}
function unique(a:string[]){return [...new Set(a.map(s=>s.normalize('NFC')))];}
export function vowelDifference(right:string,wrong:string,content:any){const r=[...stripTrop(right).normalize('NFD')],w=[...stripTrop(wrong).normalize('NFD')];for(let i=0;i<Math.max(r.length,w.length);i++){if(r[i]!==w[i]){const rn=content.vowel_names[r[i]]?.[0]||(r[i]==='ּ'?'dagesh':content.letter_names[r[i]]);const wn=content.vowel_names[w[i]]?.[0]||(w[i]==='ּ'?'dagesh':content.letter_names[w[i]]);if(rn&&wn)return `Here the text has ${rn}, not ${wn}.`;if(rn)return `Check the ${rn} in the correct form.`;}}return 'Compare the vowel points and dagesh with the printed form.';}
export function buildQuestions(data:Data,c:any):Question[]{
 const out:Question[]=[];const tropKeys=Object.keys(data.meta.trop);
 const add=(vi:number,wi:number|undefined,type:string,prompt:string,correct:string,others:string[],explanation:string,suffix='')=>{const choices=unique([correct,...others]).slice(0,4);if(type!=='read'&&choices.length<2)return;out.push({id:`${vi}:${type}:${wi??'v'}${suffix}`,vi,wi,type,prompt,correct:correct.normalize('NFC'),options:choices,explanation});};
 data.verses.forEach((v,vi)=>{
   add(vi,undefined,'read','Lein this pasuk from the scroll letters. Then reveal the answer and mark any words you missed.','Self-check',[],'Be honest about vowels, stress and trop. Peeking keeps this item in short review.');
   v.w.forEach((w,wi)=>{
     if(w.dv)return;
     const trop=data.meta.trop[w.t];
     if(trop)add(vi,wi,'trop','Which trop belongs on the highlighted word?',trop.name,[...(c.trop_confusable_with[w.t]||[]),...tropKeys].filter(t=>t!==w.t&&data.meta.trop[t]).map(t=>data.meta.trop[t].name),`${trop.name}. ${c.trop_role[w.t]||''}`);
     if(w.dx?.length)add(vi,wi,'vowels','How is the highlighted word vowelled here?',stripTrop(w.p),w.dx.map(stripTrop),`The printed form is ${stripTrop(w.p)}. Compare each vowel point and dagesh.`);
     if(w.ns>1)add(vi,wi,'stress','Where is the stress on the last part of this word?',w.st===0?'Milra — last syllable':"Mil'eil — second-to-last syllable",[w.st===0?"Mil'eil — second-to-last syllable":'Milra — last syllable'],`The stressed syllable is marked with * in ${w.tr}.`);
     w.sh?.forEach((sh,si)=>{const part=w.p.split('־')[sh[0]]||w.p;const letter=letters(part)[sh[1]];add(vi,wi,'sheva',`Is the sheva under ${c.letter_names[letter]||letter} (letter ${sh[1]+1}${w.p.includes('־')?`, part ${sh[0]+1}`:''}) said or silent?`,sh[2]?'Said — sheva na':'Silent — sheva nach',[sh[2]?'Silent — sheva nach':'Said — sheva na'],c.sheva_rule_explanations[sh[3]]||'Follow the checked sheva annotation in the text.',`:${si}`);});
     if(w.t==='shalsheles')add(vi,wi,'special','Which rare trop appears here?','Shalsheles',['Pazer','Segol','Zarka'],"Vayema'en at Bereishis 39:8 is the only Shalsheles in Vayeshev.");
     if(w.hv)add(vi,wi,'special','The scroll has הוא. How is it read in this pasuk?','Hi',['Hu'],"Here הוא is read hi, referring to a woman.");
     if(w.kk)add(vi,wi,'special','This is a kri/ksiv. Which form do you read?',stripTrop(w.p),[w.s,...(w.dx||[])],`The written letters are ${w.s}; read ${stripTrop(w.p)}.`);
   });
   if(v.w.length>=3){const seq=v.w.slice(0,3).map(w=>data.meta.trop[w.t]?.name||w.t);add(vi,undefined,'pattern','Which trop sequence belongs to the first three words?',seq.join(' → '),[seq.slice().reverse().join(' → '),['Mercha','Tipcha','Sof Pasuk'].join(' → '),['Munach','Zakef Katon','Tipcha'].join(' → '),['Darga','Tevir','Tipcha'].join(' → ')],`Follow the first three words: ${seq.join(' → ')}.`);}
   const next=data.verses[vi+1];if(next&&next.b===v.b){const correct=next.w.slice(0,3).map(w=>w.p).join(' ');add(vi,undefined,'next',next.a!==v.a?`This aliyah ends here. How does ${data.meta.aliyos[next.a-1].name} begin?`:'How does the next pasuk begin?',correct,data.verses.filter((q,j)=>q.b===v.b&&j!==vi+1).slice(0,8).map(q=>q.w.slice(0,3).map(w=>w.p).join(' ')),`The next pasuk is ${ref(next)}: ${correct}`);}
 });
 data.traps.forEach((trap,ti)=>trap.f.forEach((form,fi)=>form.at.forEach(([vi,wi,pi])=>{if(data.verses[vi]?.w[wi]?.dv)return;add(vi,wi,'lookalike',`These scroll letters look alike: ${trap.sk}. Which form belongs here${pi?` in part ${pi+1}`:''}?`,stripTrop(form.n),trap.f.filter((_,i)=>i!==fi).map(f=>stripTrop(f.n)),c.lookalike_notes[trap.sk]||`Here the printed form is ${form.n}.`,`:${ti}:${fi}:${pi}`);})));return out;
}
export function grade(old:Item|undefined,right:boolean,now:number,peek=false,elapsed=10000,rng= Math.random):Item{
 const s:Item={due:now,streak:0,recovery:0,misses:0,right:0,ease:2.3,last:now,...old};s.last=now;
 let delay=90000;
 if(!right){s.misses++;s.streak=0;s.recovery=2;s.ease=Math.max(1.3,s.ease-.2);delay=90000;}
 else if(peek){s.right++;s.streak=0;s.recovery=Math.max(1,s.recovery);delay=120000;}
 else{s.right++;if(s.recovery>0)s.recovery--;if(s.recovery>0){s.streak=0;delay=90000;}else{s.streak++;s.ease=Math.max(1.3,Math.min(3,s.ease+(elapsed<8000?.08:elapsed>25000?-.04:0)));delay=s.streak===1?600000:s.streak===2?3600000:s.streak===3?21600000:Math.min(86400000*3,21600000*Math.pow(s.ease,s.streak-3));}}
 s.due=Math.min(deadline,Math.round(now+delay*(.9+.2*rng())));return s;
}
export function learnVerse(p:Progress,vi:number,questions:Question[],now:number){p.learned[vi]=true;p.lastVerse=vi;p.reviewRun=0;const seen=new Set<string>();for(const q of questions.filter(q=>q.vi===vi)){if(seen.has(q.type))continue;seen.add(q.type);p.items[q.id]??={due:Math.min(deadline,now),streak:0,recovery:0,misses:0,right:0,ease:2.3,last:0};}}
export function chooseNext(questions:Question[],p:Progress,now:number,rng=Math.random):Question|null{
 let candidates=questions.filter(q=>p.items[q.id]&&p.items[q.id].due<=now&&!p.recent.slice(-2).includes(q.vi));
 const different=candidates.filter(q=>q.type!==p.lastType);if(different.length)candidates=different;
 if(!candidates.length)return null;
 const weights=candidates.map(q=>{const i=p.items[q.id];return(1+Math.min(12,(now-i.due)/3600000)+i.misses*2)*(q.type==='read'||q.type==='special'||q.wi!==undefined&&p.trouble[`${q.vi}:${q.wi}`]?2:1);});let needle=rng()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<candidates.length;i++){needle-=weights[i];if(needle<=0)return candidates[i];}return candidates[candidates.length-1];
}
export function validateProgress(raw:any,questions:Question[]):Progress{
 const fail=()=>{throw new Error('This is not a valid Vayeshev Codex progress backup. Nothing was changed.');};
 if(!raw||raw.schema!==1||!raw.items||!raw.learned||!raw.displays||!raw.trouble||!raw.settings||!raw.daily||!Array.isArray(raw.recent))return fail();
 if(raw.reviewRun!==undefined&&(!Number.isInteger(raw.reviewRun)||raw.reviewRun<0))return fail();
 const ids=new Set(questions.map(q=>q.id));const validVi=(n:any)=>Number.isInteger(Number(n))&&Number(n)>=0&&Number(n)<129;
 for(const [id,val] of Object.entries(raw.items)){const s=val as Item;if(!ids.has(id)||!s||!['due','streak','recovery','misses','right','ease','last'].every(k=>Number.isFinite((s as any)[k])))return fail();if(s.due<0||s.due>deadline||s.last<0||s.ease<1.3||s.ease>3||![s.streak,s.recovery,s.misses,s.right].every(n=>Number.isInteger(n)&&n>=0)||s.recovery>2)return fail();}
 for(const [key,val] of Object.entries(raw.learned))if(!validVi(key)||typeof val!=='boolean')return fail();
 for(const [key,val] of Object.entries(raw.displays)){const d=val as Display;if(!validVi(key)||!d||typeof d.trop!=='boolean'||typeof d.vowels!=='boolean')return fail();}
 for(const [key,val] of Object.entries(raw.trouble)){const [vi,wi]=key.split(':').map(Number);if(!validVi(vi)||!Number.isInteger(wi)||wi<0||wi>100||typeof val!=='boolean')return fail();}
 if(!raw.recent.every(validVi)||!validVi(raw.lastVerse)||typeof raw.lastType!=='string'||!Number.isInteger(raw.reviews)||raw.reviews<0)return fail();
 for(const [date,val] of Object.entries(raw.daily)){const d=val as any;if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!d||![d.right,d.wrong].every(n=>Number.isInteger(n)&&n>=0))return fail();}
 const s=raw.settings;if(!['','o','oy','ey'].includes(s.cholam)||!['all','no-trop','scroll'].includes(s.defaultMode)||![1,1.5,2,2.5,3,.85,.7].includes(s.speed)||!['colors','names','transliteration','repeat'].every(k=>typeof s[k]==='boolean'))return fail();
 const result=JSON.parse(JSON.stringify(raw));if(result.settings&&[.7,.85].includes(result.settings.speed))result.settings.speed=1;return result;
}
export function validateTimings(raw:any,data:Data):Timings{
 if(!raw||raw.version!==1||!raw.aliyos||Object.keys(raw.aliyos).length!==7)throw new Error('Timing file must contain all seven recordings.');
 for(let a=1;a<=7;a++){const al=raw.aliyos[a];const expected=data.verses.map((v,vi)=>({v,vi})).filter(x=>x.v.a===a);if(!al||al.shiur!==1005616+a||!Number.isFinite(al.duration)||al.duration<=0||!Array.isArray(al.pesukim)||al.pesukim.length!==expected.length)throw new Error('Timing file does not match this leining.');let previous=0;al.pesukim.forEach((t:Timing,i:number)=>{if(t.vi!==expected[i].vi||!Number.isFinite(t.start)||!Number.isFinite(t.end)||t.start<previous-.001||t.end<=t.start||t.end>al.duration+.01||typeof t.checked!=='boolean'||t.wordsChecked!==undefined&&typeof t.wordsChecked!=='boolean'||!Array.isArray(t.words)||t.words.length!==expected[i].v.w.length)throw new Error(`Invalid pasuk times in aliyah ${a}.`);let end=t.start;for(const pair of t.words){if(!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isFinite)||pair[0]<end-.002||pair[1]<=pair[0]||pair[1]>t.end+.002)throw new Error(`Invalid word times in aliyah ${a}.`);end=pair[1];}previous=t.end;});}
 return JSON.parse(JSON.stringify(raw));
}

export type Activity={kind:'learn';vi:number}|{kind:'review';question:Question}|{kind:'bridge';question:Question}|{kind:'wait'};
export function chooseActivity(questions:Question[],p:Progress,now:number,total:number,rng=Math.random):Activity{
 const eligible=questions.filter(q=>p.items[q.id]&&p.items[q.id].due<=now&&!p.recent.slice(-2).includes(q.vi));
 const fresh=Array.from({length:total},(_,i)=>i).find(i=>!p.learned[i]);
 const beforeFriday=now<Date.parse('2026-12-04T00:00:00-05:00');
 if(beforeFriday&&fresh!==undefined&&((p.reviewRun||0)>=8||eligible.length<=1))return {kind:'learn',vi:fresh};
 const q=chooseNext(questions,p,now,rng);if(q)return {kind:'review',question:q};
 // A short bridge question from a different learned pasuk avoids a stuck recent-history queue.
 if(!Object.values(p.items).some(i=>i.due<=now))return {kind:'wait'};
 const reads=questions.filter(q=>!p.recent.slice(-2).includes(q.vi)&&q.type==='read');
 const bridge=reads.find(q=>p.learned[q.vi])||reads[0];
 return bridge?{kind:'bridge',question:bridge}:{kind:'wait'};
}
export function adjustTimings(original:Timings,data:Data,vi:number,start:number,end:number,checked=false):Timings{
 const next=structuredClone(original),rows=next.aliyos[data.verses[vi].a]?.pesukim,index=rows?.findIndex(t=>t.vi===vi)??-1;
 if(!rows||index<0||!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start)throw new Error('Start and end must be valid seconds within this recording.');
 function move(t:Timing,s:number,e:number){if(e<=s)throw new Error('This adjustment would remove a neighboring pasuk. Adjust that pasuk first.');if(s===t.start&&e===t.end)return;const old=t.start,ratio=(e-s)/(t.end-t.start);t.words=t.words.map(w=>w.map(x=>s+(x-old)*ratio));t.start=s;t.end=e;t.checked=false;t.wordsChecked=false;}
 if(index>0&&rows[index-1].end>start)move(rows[index-1],rows[index-1].start,start);
 if(index<rows.length-1&&rows[index+1].start<end)move(rows[index+1],end,rows[index+1].end);
 move(rows[index],start,end);rows[index].checked=checked;return validateTimings(next,data);
}
