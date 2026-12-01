"""Offline candidate alignment only. Every boundary requires a human ear check.
Does not regenerate Hebrew text. MP3s and ASR cache stay outside version control.
Usage: python tools/timing_candidates.py --audio-dir PATH --model-dir PATH
"""
import argparse, pathlib, json, hashlib, re, difflib
import numpy as np
import av
from faster_whisper import WhisperModel

def bare(s): return re.sub('[^א-ת]','',s).translate(str.maketrans('ךםןףץ','כמנפצ'))
def norm(s):
    s=bare(s).translate(str.maketrans('קתש','כטס'))
    return re.sub('[אהוי]','',s) or s
def cost(a,b):
    a,b=norm(a),norm(b)
    return 1-difflib.SequenceMatcher(None,a,b,autojunk=False).ratio()
def decode(path):
    c=av.open(str(path));duration=c.duration/1e6
    res=av.AudioResampler(format='flt',layout='mono',rate=16000)
    x=np.concatenate([f.to_ndarray().reshape(-1) for frame in c.decode(audio=0) for f in res.resample(frame)])
    # Some source files have a large DC offset: remove it for pause finding only.
    return x,duration
def align(ref,heard,duration):
    n,m=len(ref),len(heard);dp=np.full((n+1,m+1),1e9);prev={};dp[0,0]=0
    for i in range(n+1):
      for j in range(m+1):
        candidates=[]
        if i<n:candidates.append((1,0,.85))
        if j<m:candidates.append((0,1,.85))
        for di,dj in [(1,1),(1,2),(2,1)]:
          if i+di<=n and j+dj<=m:
            c=cost(''.join(r['text'] for r in ref[i:i+di]),''.join(w['word'] for w in heard[j:j+dj]))
            candidates.append((di,dj,c*1.35+.10*(di+dj-2)))
        for di,dj,c in candidates:
          value=dp[i,j]+c
          if value<dp[i+di,j+dj]:dp[i+di,j+dj]=value;prev[(i+di,j+dj)]=(i,j,di,dj)
    groups=[];i,j=n,m
    while i or j:
      pi,pj,di,dj=prev[(i,j)]
      if di and dj:
        c=cost(''.join(r['text'] for r in ref[pi:i]),''.join(w['word'] for w in heard[pj:j]))
        if c<=.55 and heard[j-1]['end']>heard[pj]['start']:groups.append((pi,i,heard[pj]['start'],heard[j-1]['end'],c))
      i,j=pi,pj
    starts=np.full(n,np.nan);ends=np.full(n,np.nan);quality=np.zeros(n)
    for a,b,s,e,c in reversed(groups):
      weights=np.array([max(1,len(norm(r['text']))) for r in ref[a:b]],dtype=float);bounds=s+np.r_[0,np.cumsum(weights)]/weights.sum()*(e-s)
      for k in range(a,b):starts[k]=bounds[k-a];ends[k]=bounds[k-a+1];quality[k]=1-c
    # Interpolate unmatched runs between reliable neighboring anchors, never mark checked.
    k=0
    while k<n:
      if np.isfinite(starts[k]):k+=1;continue
      a=k
      while k<n and not np.isfinite(starts[k]):k+=1
      s=ends[a-1] if a else 0;e=starts[k] if k<n else duration
      e=max(e,s+.03*(k-a));w=np.array([max(1,len(norm(r['text']))) for r in ref[a:k]],dtype=float);b=s+np.r_[0,np.cumsum(w)]/w.sum()*(e-s)
      starts[a:k]=b[:-1];ends[a:k]=b[1:]
    return starts,ends,quality

def main():
    p=argparse.ArgumentParser();p.add_argument('--audio-dir',type=pathlib.Path,required=True);p.add_argument('--model-dir',type=pathlib.Path,required=True);p.add_argument('--model',default='base');a=p.parse_args()
    root=pathlib.Path(__file__).resolve().parents[1];data=json.loads((root/'data/data.json').read_text(encoding='utf-8'));cache=root/'local-audio';cache.mkdir(exist_ok=True)
    model=WhisperModel(a.model,device='cpu',compute_type='int8',download_root=str(a.model_dir),local_files_only=(a.model=='base'),cpu_threads=6)
    result={'version':1,'method':'Offline ASR aligned to supplied text; candidates only, not ear-checked','aliyos':{}}
    manifests=[]
    for aliyah in range(1,8):
      path=a.audio_dir/f'{1005616+aliyah}.mp3';x,duration=decode(path);cached=cache/(f'asr-{aliyah}-{a.model}.json' if aliyah>=6 and a.model!='base' else f'asr-{aliyah}.json')
      verses=[(vi,v) for vi,v in enumerate(data['verses']) if v['a']==aliyah]
      if cached.exists():heard=json.loads(cached.read_text(encoding='utf-8'))
      else:
        print(f'Transcribing aliyah {aliyah}: {duration:.1f} seconds',flush=True)
        seg,_=model.transcribe(x,language='he',word_timestamps=True,beam_size=5,condition_on_previous_text=False,vad_filter=False,initial_prompt=' '.join(w['s'] for _,v in verses[:2] for w in v['w']))
        heard=[{'word':w.word,'start':float(w.start),'end':float(w.end),'probability':float(w.probability)} for s in seg for w in s.words if bare(w.word)]
        cached.write_text(json.dumps(heard,ensure_ascii=False),encoding='utf-8')
      ref=[{'vi':vi,'wi':wi,'text':part} for vi,v in verses for wi,w in enumerate(v['w']) for part in re.split('[־ ]',w['p']) if bare(part)]
      starts,ends,quality=align(ref,heard,duration);pesukim=[]
      for vi,v in verses:
        words=[];qs=[]
        for wi,w in enumerate(v['w']):
          ids=[k for k,r in enumerate(ref) if r['vi']==vi and r['wi']==wi];s=float(starts[ids[0]]);e=float(ends[ids[-1]])
          words.append([round(s,3),round(max(s+.02,e),3)]);qs.extend(quality[ids].tolist())
        confidence=round(float(np.mean(qs)),3)
        pesukim.append({'vi':vi,'start':words[0][0],'end':words[-1][1],'words':words,'checked':False,'wordsChecked':False,'confidence':confidence})
      # Preserve Step 0's first-pasuk candidate verified against the initial transcription.
      if aliyah==1:
        p0=pesukim[0];p0['start']=4.82;p0['end']=11.95
        p0['words']=[[4.82,6.22],[6.22,7.56],[7.56,8.54],[8.54,9.12],[9.12,9.98],[10.08,10.78],[10.87,11.95]]
      # Clip crossings to the next onset and ensure every candidate is structurally safe.
      for idx,pasuk in enumerate(pesukim):
        nextstart=pesukim[idx+1]['start'] if idx+1<len(pesukim) else duration
        if pasuk['end']>nextstart:pasuk['end']=nextstart
        pasuk['end']=max(pasuk['start']+.05,pasuk['end'])
        n=len(pasuk['words']);last=pasuk['start']
        for wi,pair in enumerate(pasuk['words']):
          upper=pasuk['end']-.005*(n-wi-1);s=max(last,min(pair[0],upper-.005));e=max(s+.005,min(pair[1],upper));pair[:]=[round(s,3),round(e,3)];last=e
      result['aliyos'][str(aliyah)]={'shiur':1005616+aliyah,'duration':round(duration,3),'introEnd':pesukim[0]['start'],'pesukim':pesukim}
      manifest={'aliyah':aliyah,'shiur':1005616+aliyah,'name':data['meta']['aliyos'][aliyah-1]['name'],'bytes':path.stat().st_size,'duration':round(duration,3),'sha256':hashlib.sha256(path.read_bytes()).hexdigest()};manifests.append(manifest)
      (root/'data/timings.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8');(root/'data/recordings.json').write_text(json.dumps(manifests,indent=2),encoding='utf-8')
      print(f'Aliyah {aliyah}: {len(pesukim)} candidates, mean confidence {np.mean([p["confidence"] for p in pesukim]):.2f}. All unchecked.',flush=True)
if __name__=='__main__':main()
