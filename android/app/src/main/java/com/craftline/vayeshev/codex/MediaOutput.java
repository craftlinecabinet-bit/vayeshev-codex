package com.craftline.vayeshev.codex;
import android.content.*;import android.media.*;import android.os.*;import java.io.*;
final class MediaOutput {
 static String choice(Context c){return c.getSharedPreferences("media-output",0).getString("choice","auto");}
 static String label(AudioDeviceInfo d){return d.getId()+": "+d.getProductName()+" (type "+d.getType()+")";}
 static boolean music(AudioDeviceInfo d){int t=d.getType();return t==AudioDeviceInfo.TYPE_BLUETOOTH_A2DP||t==AudioDeviceInfo.TYPE_BLE_HEADSET||t==AudioDeviceInfo.TYPE_BLE_SPEAKER||t==AudioDeviceInfo.TYPE_BUILTIN_SPEAKER||t==AudioDeviceInfo.TYPE_WIRED_HEADPHONES||t==AudioDeviceInfo.TYPE_WIRED_HEADSET||t==AudioDeviceInfo.TYPE_USB_HEADSET;}
 static void apply(Context c,AudioManager manager,MediaPlayer player)throws IOException{String selected=choice(c);if(selected.equals("auto"))return;if(Build.VERSION.SDK_INT<28)throw new IOException("Use Automatic output on this Android version.");for(AudioDeviceInfo d:manager.getDevices(AudioManager.GET_DEVICES_OUTPUTS))if(music(d)&&selected.equals(String.valueOf(d.getId()))){if(!player.setPreferredDevice(d))throw new IOException("Android refused that speaker. Choose Automatic or reconnect Bluetooth.");return;}throw new IOException("The selected speaker is disconnected. Choose an output again in Sound check.");}
 static String report(Context c,AudioManager manager){StringBuilder s=new StringBuilder("Selected media output: "+choice(c)+"\nMedia volume: "+manager.getStreamVolume(AudioManager.STREAM_MUSIC)+"/"+manager.getStreamMaxVolume(AudioManager.STREAM_MUSIC)+"; muted: "+manager.isStreamMute(AudioManager.STREAM_MUSIC)+"\nAvailable outputs:\n");for(AudioDeviceInfo d:manager.getDevices(AudioManager.GET_DEVICES_OUTPUTS))s.append(label(d)).append("\n");return s.toString();}
}
