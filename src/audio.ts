import {Capacitor,registerPlugin} from '@capacitor/core';
import recordings from '../data/recordings.json';
export type Playback={state:string;reason:string;position:number;requestId:number;aliyah:number};
export type AudioStatus={recordings:{aliyah:number;downloaded:boolean;duration:number;bytes:number}[];downloading:boolean;report:string};
type PlayOptions={aliyah:number;start:number;end:number;speed:number;requestId:number};
interface LibraryPlugin{play(o:PlayOptions):Promise<void>;stop():Promise<void>;pause():Promise<void>;resume():Promise<void>;status():Promise<AudioStatus>;downloadAll():Promise<void>;copyText(o:{text:string}):Promise<void>;loadState():Promise<{text:string}>;saveState(o:{text:string}):Promise<void>;exportFile(o:{text:string;name:string}):Promise<void>;addListener(name:string,fn:(e:any)=>void):Promise<unknown>}
export const nativeApp=Capacitor.isNativePlatform();
const plugin=registerPlugin<LibraryPlugin>('LibraryAudio');
let dbPromise:Promise<IDBDatabase>|undefined;
function db(){return dbPromise??=new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('vayeshev-codex-recordings',1);r.onupgradeneeded=()=>r.result.createObjectStore('recordings');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(new Error('Browser audio storage is unavailable.'));});}
async function stored(a:number):Promise<Blob|undefined>{const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('recordings').objectStore('recordings').get(a);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
export class AudioService{
 onPlayback:(e:Playback)=>void=()=>{};onDownload:(e:{progress?:number;aliyah?:number;finished?:boolean})=>void=()=>{};
 private audio:HTMLAudioElement|null=null;private timer:number|undefined;private url='';private options:PlayOptions|null=null;private generation=0;private cancelLoad:(()=>void)|undefined;
 async init(){if(nativeApp){await plugin.addListener('playback',e=>this.onPlayback(e));await plugin.addListener('download',e=>this.onDownload(e));}}
 async status():Promise<AudioStatus>{if(nativeApp)return plugin.status();const rows=await Promise.all(recordings.map(async r=>{const file=await stored(r.aliyah);return{aliyah:r.aliyah,downloaded:!!file,duration:r.duration,bytes:file?.size||0};}));return {recordings:rows,downloading:false,report:'Browser edition. Active speaker and microphone route cannot be verified in a browser.\n'+rows.map(r=>`${recordings[r.aliyah-1].name}: ${r.downloaded?'saved':'not loaded'}, ${r.duration}s`).join('\n')};}
 async downloadAll(){if(!nativeApp)throw new Error('In Chrome, choose the seven MP3 files below. The Android app downloads them directly.');await plugin.downloadAll();}
 async importFiles(files:FileList){for(const f of files){const r=recordings.find(x=>f.name.includes(String(x.shiur)));if(!r)throw new Error(`Use an original recording filename, such as 1005617.mp3. Unrecognized: ${f.name}`);if(f.size!==r.bytes)throw new Error(`${f.name} differs from the reference recording.`);const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()))].map(b=>b.toString(16).padStart(2,'0')).join('');if(hash!==r.sha256)throw new Error(`${f.name} does not match the reference recording.`);const d=await db();await new Promise<void>((resolve,reject)=>{const tx=d.transaction('recordings','readwrite');tx.objectStore('recordings').put(f,r.aliyah);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});this.onDownload({aliyah:r.aliyah});}}
 private emit(state:string,reason:string){if(this.options)this.onPlayback({state,reason,position:this.audio?.currentTime||0,requestId:this.options.requestId,aliyah:this.options.aliyah});}
 async play(o:PlayOptions){
  if(nativeApp)return plugin.play(o);
  await this.stop();const generation=++this.generation;const blob=await stored(o.aliyah);
  if(generation!==this.generation)return;if(!blob)throw new Error('Choose this recording in More → Recordings first.');
  this.options=o;this.url=URL.createObjectURL(blob);const a=new Audio(this.url);this.audio=a;a.preservesPitch=true;a.playbackRate=o.speed;
  const ended=(reason:string)=>{if(this.audio!==a)return;const e={state:'idle',reason,position:a.currentTime,requestId:o.requestId,aliyah:o.aliyah};this.clear();this.onPlayback(e);};
  await new Promise<void>((resolve,reject)=>{const timer=window.setTimeout(()=>{if(this.audio===a)this.clear();reject(new Error('The recording took too long to open.'));},15000);const finish=(error?:Error)=>{clearTimeout(timer);this.cancelLoad=undefined;error?reject(error):resolve();};this.cancelLoad=()=>finish();a.onloadedmetadata=()=>finish();a.onerror=()=>{finish(new Error('The recording could not be opened.'));ended('error');};a.load();});
  if(this.audio!==a)return;a.onended=()=>ended('ended');a.onerror=()=>ended('error');a.currentTime=o.start;
  try{await a.play();}catch(e){if(this.audio===a)this.clear();throw e;}
  if(this.audio!==a)return;this.emit('playing','started');this.timer=window.setInterval(()=>{if(this.audio!==a||a.paused)return;if(a.currentTime>=o.end)ended('ended');else this.emit('playing','position');},30);
 }
 private clear(){this.cancelLoad?.();this.cancelLoad=undefined;if(this.timer)clearInterval(this.timer);this.timer=undefined;if(this.audio){this.audio.onended=null;this.audio.onerror=null;this.audio.onloadedmetadata=null;this.audio.pause();this.audio.src='';this.audio=null;}if(this.url)URL.revokeObjectURL(this.url);this.url='';}
 async stop(){if(nativeApp)return plugin.stop();this.generation++;this.emit('idle','stopped');this.clear();}
 async pause(){if(nativeApp)return plugin.pause();this.audio?.pause();this.emit('paused','user');}
 async resume(){if(nativeApp)return plugin.resume();if(!this.audio)throw new Error('Choose a pasuk to play.');await this.audio.play();this.emit('playing','resumed');}
 async copy(text:string){if(nativeApp)return plugin.copyText({text});await navigator.clipboard.writeText(text);}
 async export(text:string,name:string){if(nativeApp)return plugin.exportFile({text,name});const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 async loadState(){return nativeApp?(await plugin.loadState()).text:'';}
 async saveState(text:string){if(nativeApp)await plugin.saveState({text});}
}
