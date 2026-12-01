package com.craftline.vayeshev.codex;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
 @Override public void onCreate(android.os.Bundle savedInstanceState) {
  registerPlugin(TestAudioPlugin.class);
  registerPlugin(LibraryAudioPlugin.class);
  registerPlugin(LeinAudioPlugin.class);
  super.onCreate(savedInstanceState);
  setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
 }
}

