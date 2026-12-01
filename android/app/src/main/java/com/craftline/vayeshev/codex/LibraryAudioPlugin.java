package com.craftline.vayeshev.codex;

import android.content.*;
import android.media.*;
import android.os.*;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.text.SimpleDateFormat;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;

@CapacitorPlugin(name="LibraryAudio")
public class LibraryAudioPlugin extends Plugin {
 private final Handler main=new Handler(Looper.getMainLooper());
 private final ExecutorService worker=Executors.newSingleThreadExecutor();
 private final AtomicBoolean downloading=new AtomicBoolean(false);
 private JSONArray catalogue=new JSONArray();
 private AudioManager manager;
 private SharedPreferences prefs;
 private MediaPlayer player;
 private PluginCall pending;
 private AudioFocusRequest focus;
 private Runnable tick,timeout;
 private boolean foreground=true,paused=false;
 private int aliyah=0,requestId=0;
 private double end=0;
 private String output="Not observed yet";

 @Override public void load(){
  manager=(AudioManager)getContext().getSystemService(Context.AUDIO_SERVICE);
  prefs=getContext().getSharedPreferences("library-audio",Context.MODE_PRIVATE);
  try(InputStream in=getContext().getAssets().open("public/recordings.json")){
   catalogue=new JSONArray(new String(readAll(in),StandardCharsets.UTF_8));
   JSONObject first=catalogue.getJSONObject(0);SharedPreferences old=getContext().getSharedPreferences("sound-test",Context.MODE_PRIVATE);
   if(file(1).length()==first.getLong("bytes")&&old.getString("sha256","").equals(first.getString("sha256")))prefs.edit().putString("verified-1",first.getString("sha256")).putLong("duration-1",174414).apply();
  }catch(Exception e){log("Recording catalogue could not load: "+e.getMessage());}
 }
 private byte[] readAll(InputStream in)throws IOException{ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1)out.write(b,0,n);return out.toByteArray();}
 private File file(int a){return new File(getContext().getFilesDir(),a==1?"fessel-rishon.mp3":"fessel-"+a+".mp3");}
 private JSONObject entry(int a)throws JSONException{if(a<1||a>7)throw new JSONException("Unknown aliyah");return catalogue.getJSONObject(a-1);}
 private boolean ready(int a){try{JSONObject m=entry(a);return file(a).length()==m.getLong("bytes")&&prefs.getString("verified-"+a,"").equals(m.getString("sha256"));}catch(Exception e){return false;}}
 private synchronized void log(String message){String line=new SimpleDateFormat("MM-dd HH:mm:ss",Locale.US).format(new Date())+" — "+message;String[] lines=(line+"\n"+prefs.getString("errors","")).split("\n");prefs.edit().putString("errors",String.join("\n",Arrays.copyOf(lines,Math.min(lines.length,20)))).apply();}
 private double position(){try{return player==null?0:player.getCurrentPosition()/1000.0;}catch(Exception e){return 0;}}
 private void event(String state,String reason){JSObject e=new JSObject();e.put("state",state);e.put("reason",reason);e.put("requestId",requestId);e.put("aliyah",aliyah);e.put("position",position());notifyListeners("playback",e);}
 private String outputName(AudioDeviceInfo d){if(d==null)return "Android has not reported an output";return switch(d.getType()){case AudioDeviceInfo.TYPE_BUILTIN_SPEAKER->"Phone speaker";case AudioDeviceInfo.TYPE_BLUETOOTH_A2DP->"Bluetooth music";case AudioDeviceInfo.TYPE_BLUETOOTH_SCO->"Bluetooth call audio";case AudioDeviceInfo.TYPE_WIRED_HEADPHONES,AudioDeviceInfo.TYPE_WIRED_HEADSET->"Wired headphones";case AudioDeviceInfo.TYPE_BLE_HEADSET,AudioDeviceInfo.TYPE_BLE_SPEAKER->"Bluetooth LE audio";default->"Device type "+d.getType();};}
 private String report(){StringBuilder s=new StringBuilder("Vayeshev Codex "+BuildConfig.VERSION_NAME+" / build "+BuildConfig.VERSION_CODE+"\n"+Build.MANUFACTURER+" "+Build.MODEL+" / Android "+Build.VERSION.RELEASE+"\n");long used=0;for(int a=1;a<=7;a++){used+=file(a).length();try{s.append(entry(a).getString("name")).append(": ").append(ready(a)?"downloaded; identity and duration match":"not downloaded / needs verification").append("; ").append(prefs.getLong("duration-"+a,0)/1000.0).append(" seconds\n");}catch(Exception e){s.append("Catalogue missing\n");}}s.append("Maftir: no reference recording available\nAudio storage: ").append(used).append(" bytes\nLast active output: ").append(output).append("\nAndroid audio mode: ").append(manager.getMode()).append("\nPhone microphone: see Sound test\nBluetooth/car acceptance: not yet tested by Michael\nLast errors:\n").append(prefs.getString("errors","None"));s.append("\n").append(MediaOutput.report(getContext(),manager));return s.toString();}
 @PluginMethod public void status(PluginCall call){JSObject r=new JSObject();JSArray rows=new JSArray();for(int a=1;a<=7;a++){JSObject row=new JSObject();row.put("aliyah",a);row.put("downloaded",ready(a));row.put("duration",prefs.getLong("duration-"+a,0)/1000.0);row.put("bytes",file(a).length());rows.put(row);}r.put("recordings",rows);r.put("downloading",downloading.get());r.put("report",report());call.resolve(r);}
 @PluginMethod public void downloadAll(PluginCall call){if(!downloading.compareAndSet(false,true)){call.reject("The recordings are already downloading.");return;}worker.execute(()->{try{long total=0,done=0;for(int a=1;a<=7;a++)total+=entry(a).getLong("bytes");for(int a=1;a<=7;a++){JSONObject m=entry(a);long bytes=m.getLong("bytes");if(!ready(a))downloadOne(a,m,done,total);done+=bytes;JSObject e=new JSObject();e.put("progress",Math.round(done*100.0/total));e.put("aliyah",a);notifyListeners("download",e);}call.resolve();}catch(Exception e){log("Download: "+e.getMessage());call.reject("Download stopped. Saved recordings are kept. Check your connection and tap Download the recordings to retry.");}finally{downloading.set(false);JSObject e=new JSObject();e.put("finished",true);notifyListeners("download",e);}});}
 private void downloadOne(int a,JSONObject m,long done,long total)throws Exception{
  File temp=new File(getContext().getFilesDir(),"download-"+a+".part");HttpURLConnection c=null;
  try{c=(HttpURLConnection)new URI("https://torahcdn.net/tdn/"+m.getInt("shiur")+".mp3").toURL().openConnection();c.setConnectTimeout(15000);c.setReadTimeout(20000);c.setInstanceFollowRedirects(false);if(c.getResponseCode()!=200)throw new IOException("HTTP "+c.getResponseCode());if(c.getContentType()==null||!c.getContentType().startsWith("audio/"))throw new IOException("The server did not send an audio file");long bytes=0;int previous=-1;MessageDigest digest=MessageDigest.getInstance("SHA-256");try(InputStream in=c.getInputStream();OutputStream out=new BufferedOutputStream(new FileOutputStream(temp))){byte[] b=new byte[16384];int n;while((n=in.read(b))!=-1){bytes+=n;if(bytes>m.getLong("bytes"))throw new IOException("Recording changed");out.write(b,0,n);digest.update(b,0,n);int pct=(int)((done+bytes)*100/total);if(pct!=previous){previous=pct;JSObject e=new JSObject();e.put("progress",pct);e.put("aliyah",a);notifyListeners("download",e);}}}StringBuilder hash=new StringBuilder();for(byte b:digest.digest())hash.append(String.format(Locale.US,"%02x",b));if(bytes!=m.getLong("bytes")||!hash.toString().equals(m.getString("sha256")))throw new IOException("Recording incomplete or changed; timing review required");MediaMetadataRetriever meta=new MediaMetadataRetriever();long duration;try{meta.setDataSource(temp.getAbsolutePath());duration=Long.parseLong(meta.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION));}finally{meta.release();}if(Math.abs(duration/1000.0-m.getDouble("duration"))>1)throw new IOException("Recording duration changed");android.system.Os.rename(temp.getAbsolutePath(),file(a).getAbsolutePath());prefs.edit().putString("verified-"+a,hash.toString()).putLong("duration-"+a,duration).apply();}finally{if(c!=null)c.disconnect();if(temp.exists())temp.delete();}
 }
 private final AudioManager.OnAudioFocusChangeListener focusListener=change->{if(change<0)main.post(()->pauseInternal("interrupted"));};
 private boolean focus(){AudioAttributes attr=new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();if(Build.VERSION.SDK_INT>=26){focus=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(attr).setOnAudioFocusChangeListener(focusListener,main).build();return manager.requestAudioFocus(focus)==AudioManager.AUDIOFOCUS_REQUEST_GRANTED;}return manager.requestAudioFocus(focusListener,AudioManager.STREAM_MUSIC,AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)==AudioManager.AUDIOFOCUS_REQUEST_GRANTED;}
 private void abandon(){if(Build.VERSION.SDK_INT>=26&&focus!=null){manager.abandonAudioFocusRequest(focus);focus=null;}else manager.abandonAudioFocus(focusListener);}
 private void release(String reason){event("idle",reason);if(tick!=null)main.removeCallbacks(tick);if(timeout!=null)main.removeCallbacks(timeout);if(player!=null){player.release();player=null;}if(pending!=null){pending.reject("Playback was stopped before it started.");pending=null;}paused=false;abandon();}
 private void pauseInternal(String reason){if(player==null)return;if(pending!=null){release(reason);return;}try{player.pause();paused=true;if(tick!=null)main.removeCallbacks(tick);event("paused",reason);abandon();}catch(Exception e){log("Pause: "+e.getMessage());release("error");}}
 private void pulse(MediaPlayer p){if(player!=p||paused)return;try{if(Build.VERSION.SDK_INT>=28)output=outputName(p.getRoutedDevice());else output="Active route not reported on this Android version";if(position()>=end){release("ended");return;}event("playing","position");tick=()->pulse(p);main.postDelayed(tick,30);}catch(Exception e){log("Playback position: "+e.getMessage());release("error");}}
 @PluginMethod public void play(PluginCall call){int a=call.getInt("aliyah",0);double start=call.getDouble("start",-1.0),stop=call.getDouble("end",-1.0),speed=call.getDouble("speed",1.0);if(!ready(a)){call.reject("Download this recording first in More → Recordings.");return;}try{if(!Double.isFinite(start)||!Double.isFinite(stop)||start<0||stop<=start||stop>entry(a).getDouble("duration")+.01||!(speed==1||speed==1.5||speed==2||speed==2.5||speed==3)){call.reject("Invalid playback times or speed.");return;}}catch(Exception e){call.reject("Recording details are unavailable.");return;}
  main.post(()->{release("replaced");aliyah=a;end=stop;requestId=call.getInt("requestId",0);pending=call;try{if(!foreground)throw new IOException("Keep the app open while listening");if(!focus())throw new IOException("Another app is using audio");MediaPlayer p=new MediaPlayer();player=p;p.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());MediaOutput.apply(getContext(),manager,p);p.setDataSource(file(a).getAbsolutePath());p.setOnErrorListener((mp,what,extra)->{if(player!=mp)return true;log("Player error "+what+"/"+extra);release("error");return true;});p.setOnCompletionListener(mp->{if(player==mp)release("ended");});p.setOnPreparedListener(mp->{if(player!=mp)return;try{if(stop>mp.getDuration()/1000.0+.01)throw new IOException("Sample exceeds recording");mp.setOnSeekCompleteListener(seeked->{if(player!=seeked)return;try{main.removeCallbacks(timeout);seeked.setPlaybackParams(new PlaybackParams().setSpeed((float)speed).setPitch(1));seeked.start();paused=false;PluginCall readyCall=pending;pending=null;event("playing","started");if(readyCall!=null)readyCall.resolve();pulse(seeked);}catch(Exception e){log("Start: "+e.getMessage());release("error");}});if(Build.VERSION.SDK_INT>=26)mp.seekTo(Math.round(start*1000),MediaPlayer.SEEK_CLOSEST);else mp.seekTo((int)Math.round(start*1000));}catch(Exception e){log("Seek: "+e.getMessage());release("error");}});timeout=()->{if(player==p){log("Playback preparation timed out");release("error");}};main.postDelayed(timeout,15000);p.prepareAsync();}catch(Exception e){log("Play: "+e.getMessage());release("error");}});
 }
 @PluginMethod public void pause(PluginCall call){main.post(()->{pauseInternal("user");call.resolve();});}
 @PluginMethod public void resume(PluginCall call){main.post(()->{try{if(player==null||!paused||!foreground)throw new IOException("Choose a pasuk to play");if(!focus())throw new IOException("Another app is using audio");player.start();paused=false;pulse(player);call.resolve();}catch(Exception e){call.reject(e.getMessage());}});}
 @PluginMethod public void stop(PluginCall call){main.post(()->{release("stopped");call.resolve();});}
 @PluginMethod public void copyText(PluginCall call){main.post(()->{ClipboardManager clipboard=(ClipboardManager)getContext().getSystemService(Context.CLIPBOARD_SERVICE);clipboard.setPrimaryClip(ClipData.newPlainText("Vayeshev Codex",call.getString("text","")));call.resolve();});}
 @PluginMethod public void loadState(PluginCall call){worker.execute(()->{JSObject r=new JSObject();File f=new File(getContext().getFilesDir(),"learning-progress.json");try{String text="";if(f.exists()){try(InputStream in=new FileInputStream(f)){text=new String(readAll(in),StandardCharsets.UTF_8);}}r.put("text",text);call.resolve(r);}catch(Exception e){call.reject("Could not read the saved progress.");}});}
 @PluginMethod public void saveState(PluginCall call){String text=call.getString("text","");if(text.length()>2000000){call.reject("Backup is too large.");return;}worker.execute(()->{File temp=new File(getContext().getFilesDir(),"learning-progress.part");try(FileOutputStream out=new FileOutputStream(temp)){out.write(text.getBytes(StandardCharsets.UTF_8));out.getFD().sync();android.system.Os.rename(temp.getAbsolutePath(),new File(getContext().getFilesDir(),"learning-progress.json").getAbsolutePath());call.resolve();}catch(Exception e){log("Saving progress: "+e.getMessage());call.reject("Could not save the progress backup.");}});}
 @PluginMethod public void exportFile(PluginCall call){String name=call.getString("name","vayeshev-codex.json");Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT);intent.addCategory(Intent.CATEGORY_OPENABLE);intent.setType("application/json");intent.putExtra(Intent.EXTRA_TITLE,name);startActivityForResult(call,intent,"exportResult");}
 @ActivityCallback private void exportResult(PluginCall call,ActivityResult result){if(call==null)return;if(result.getResultCode()!=android.app.Activity.RESULT_OK||result.getData()==null){call.reject("Export cancelled.");return;}try(OutputStream out=getContext().getContentResolver().openOutputStream(result.getData().getData())){if(out==null)throw new IOException("No file selected");out.write(call.getString("text","").getBytes(StandardCharsets.UTF_8));call.resolve();}catch(Exception e){call.reject("Could not save the file.");}}
 @Override protected void handleOnPause(){foreground=false;main.post(()->pauseInternal("background"));}
 @Override protected void handleOnResume(){foreground=true;}
 @Override protected void handleOnDestroy(){main.post(()->release("destroyed"));worker.shutdown();}
}
