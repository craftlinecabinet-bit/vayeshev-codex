import { Capacitor, registerPlugin } from '@capacitor/core';
import data from '../data/data.json';
import './sound-test.css';

interface Report { report:string; downloaded:boolean; recorded:boolean; busy:boolean; state:string; }
interface AudioBridge {
  status():Promise<Report>;
  download():Promise<void>;
  playSample(options:{start:number;end:number}):Promise<void>;
  record():Promise<{rms:number}>;
  playRecording():Promise<void>;
  stop():Promise<void>;
  copyReport(options:{extra:string}):Promise<void>;
  addListener(name:string, fn:(event:{message?:string;progress?:number;state?:string})=>void):Promise<unknown>;
}
const native=registerPlugin<AudioBridge>('TestAudio');
const isNative=Capacitor.isNativePlatform();
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const first=data.verses[0].w.map(w=>w.p).join(' ');
function readSaved(key:string,fallback:unknown){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}}
const answers:Record<string,string>=readSaved('codex-test-answers',{});
let downloaded=false, recorded=false, busy=false;
let currentReport='';
document.querySelector('#app')!.innerHTML=`
<header><a style="color:white" href="./index.html">← Back to learning</a><br><small>Codex edition · Phone test 01</small><h1>Vayeshev <span lang="he" dir="rtl">וישב</span></h1><p>Let’s check the sound before we start learning.</p></header>
<main><nav aria-label="Screens"><button id="test-tab" aria-selected="true">Sound test</button><button id="diagnostics-tab" aria-selected="false">Diagnostics</button></nav>
<div id="status" class="status" role="status" aria-live="polite">Ready when you are.</div>
<button id="stop" class="stop hidden">Stop sound / recording</button>
<section id="test-screen">
<article class="card"><div class="step">01 · Save the recording</div><h2>Rabbi Fessel’s Rishon <span id="saved" class="badge hidden">Saved</span></h2><p class="help">Download once (2.9 MB). After that, this test can run without internet.</p><button id="download" class="primary">Download test recording</button><progress id="progress" class="hidden" max="100" value="0" aria-label="Download progress"></progress></article>
<article class="card"><div class="step">02 · Listen</div><h2>Bereishis 37:1</h2><div class="hebrew" lang="he">${first}</div><button id="play" class="primary">Play first pasuk</button><p class="help">Listen for the whole first word and a clean stop before the next pasuk.</p><div class="result" data-test="pasuk"><button data-answer="yes">Heard it clearly</button><button data-answer="no">Something went wrong</button></div><details><summary>Adjust the sample’s start and end</summary><p class="help">These times are a starting point for your ear check. If you hear the introduction or part of the next pasuk, adjust them and play again.</p><div class="timings"><div><label for="start">Start (seconds)</label><input id="start" type="number" min="0" step="0.05" value="4.82"></div><div><label for="end">End (seconds)</label><input id="end" type="number" min="0" step="0.05" value="11.95"></div></div></details></article>
<article class="card"><div class="step">03 · Try the microphone</div><h2>Record your voice</h2><p class="help">Tap Record, allow microphone access, then speak for three seconds. Your voice stays on this phone.</p><button id="record" class="primary">Record 3 seconds</button><button id="replay" class="secondary">Play my recording</button><div class="result" data-test="voice"><button data-answer="yes">Heard my voice</button><button data-answer="no">Something went wrong</button></div></article>
<article class="card"><div class="step">04 · Optional car check</div><h2>Try it while parked</h2><p class="help">Connect the phone to the Tesla’s Bluetooth, then repeat the listening and recording tests. The car should stay in music mode throughout.</p><div class="result" data-test="car"><button data-answer="yes">Stayed in music mode</button><button data-answer="no">Switched / no sound</button></div></article>
<p class="notice">This first test does not grade your leining. Your phone results decide when the full app is ready to build.</p>
</section>
<section id="diagnostics-screen" class="hidden"><article class="card"><div class="step">Phone check</div><h2>Diagnostics</h2><button id="refresh" class="secondary">Refresh report</button><pre id="report"></pre><button id="copy" class="primary">Copy report</button><p class="help">If anything fails, copy this report or send a screenshot of this screen.</p></article></section>
<footer>Vayeshev Codex · 0.1.0 · Installs separately from Claude’s app.<details><summary>Credits & privacy</summary><p>Hebrew text: Miqra according to the Masorah (Hebrew Wikisource) and Phonetic MAM (MAM-basics), CC BY-SA 4.0. Taamey D font: GPL with font-embedding exception. Recording: Rabbi Chaim Fessel via TorahDownloads; downloaded directly to your phone. No analytics. Your three-second recording is stored locally and replaced when you record again.</p></details></footer></main>`;

function message(text:string,error=false){$('status').textContent=text;$('status').classList.toggle('error',error);}
function buttons(){
  for(const id of ['download','play','record','replay']) ($<HTMLButtonElement>(id)).disabled=!isNative||busy||(id==='play'&&!downloaded)||(id==='replay'&&!recorded);
  $('saved').classList.toggle('hidden',!downloaded);
  $('stop').classList.toggle('hidden',!busy);
  $('download').textContent=downloaded?'Download again':'Download test recording';
}
function extra(){return `\nYour checks: ${JSON.stringify(answers)}\nSample: ${$<HTMLInputElement>('start').value}–${$<HTMLInputElement>('end').value} seconds\nTiming confirmation: awaiting your ear check`}
async function refresh(){if(!isNative){$('report').textContent='Browser preview only. Install the Android app to test native playback and microphone routing.';return;} const r=await native.status();downloaded=r.downloaded;recorded=r.recorded;busy=r.busy;currentReport=r.report;$('report').textContent=currentReport+extra();buttons();}
async function run(action:()=>Promise<unknown>,done?:string){busy=true;buttons();try{await action();if(done)message(done);}catch(e){message(e instanceof Error?e.message:String(e),true);}finally{await refresh().catch(e=>message(String(e),true));}}
$('download').onclick=()=>run(async()=>{message('Downloading Rabbi Fessel’s recording…');$('progress').classList.remove('hidden');try{await native.download();}finally{$('progress').classList.add('hidden');}},'Recording saved. Try Play first pasuk.');
$('play').onclick=()=>{const start=Number($<HTMLInputElement>('start').value),end=Number($<HTMLInputElement>('end').value);if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start||end-start>45){message('Choose a start and end between 0 and 45 seconds apart.',true);return;}localStorage.setItem('codex-sample',JSON.stringify({start,end}));void run(()=>native.playSample({start,end}));};
$('record').onclick=()=>run(async()=>{message('Allow the microphone if asked. Speak when this changes to “Recording”.');const r=await native.record();message(r.rms<100?'Recording saved, but it was very quiet. Play it back, then try speaking closer to the phone.':'Recording saved. Tap Play my recording.');});
$('replay').onclick=()=>run(()=>native.playRecording());
$('stop').onclick=()=>run(()=>native.stop(),'Stopped.');
$('refresh').onclick=()=>refresh().catch(e=>message(String(e),true));
$('copy').onclick=()=>run(()=>native.copyReport({extra:extra()}),'Report copied. Paste it into our chat.');
function tab(diag:boolean){$('test-screen').classList.toggle('hidden',diag);$('diagnostics-screen').classList.toggle('hidden',!diag);$('test-tab').setAttribute('aria-selected',String(!diag));$('diagnostics-tab').setAttribute('aria-selected',String(diag));if(diag)void refresh();}
$('test-tab').onclick=()=>tab(false);$('diagnostics-tab').onclick=()=>tab(true);
document.querySelectorAll<HTMLElement>('[data-test]').forEach(group=>group.querySelectorAll<HTMLButtonElement>('button').forEach(b=>{const k=group.dataset.test!;b.classList.toggle('selected',answers[k]===b.dataset.answer);b.onclick=()=>{answers[k]=b.dataset.answer!;localStorage.setItem('codex-test-answers',JSON.stringify(answers));group.querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===b));};}));
const saved=readSaved('codex-sample',null);if(saved&&Number.isFinite(saved.start)&&Number.isFinite(saved.end)){$<HTMLInputElement>('start').value=String(saved.start);$<HTMLInputElement>('end').value=String(saved.end);}
if(isNative){void native.addListener('update',e=>{if(e.message)message(e.message);if(e.progress!==undefined)$<HTMLProgressElement>('progress').value=e.progress;if(e.state){busy=e.state!=='idle';buttons();if(!busy)void refresh();}});document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh();});void refresh();}else{message('Browser preview. Install Vayeshev Codex on your phone to run the sound tests.');buttons();void refresh();}

