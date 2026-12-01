package com.craftline.vayeshev.codex;
import org.junit.Test;import static org.junit.Assert.*;
public class VoiceCommandTest {
 @Test public void exactCommandsOnly(){assertEquals("stop",VoiceCommand.accept("stop",.9));assertEquals("play it",VoiceCommand.accept("play it",.9));assertEquals("",VoiceCommand.accept("do not stop",.99));assertEquals("",VoiceCommand.accept("[unk]",1));}
 @Test public void uncertainSpeechDoesNothing(){assertEquals("",VoiceCommand.accept("next",.5));assertEquals("",VoiceCommand.accept("again",Double.NaN));assertEquals("",VoiceCommand.accept("",1));}
 @Test public void naturalRequests(){assertEquals("next",VoiceCommand.accept("okay play next",.95));assertEquals("again",VoiceCommand.accept("let's repeat",.95));assertEquals("again",VoiceCommand.accept("repeat that",.95));assertEquals("play it",VoiceCommand.accept("play it again",.95));assertEquals("stop",VoiceCommand.accept("stop practice",.95));assertEquals("pause",VoiceCommand.accept("pause",.95));assertEquals("continue",VoiceCommand.accept("continue",.95));}
}
