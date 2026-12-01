package com.craftline.vayeshev.codex;
import org.junit.Test;import static org.junit.Assert.*;
public class VoiceCommandTest {
 @Test public void exactCommandsOnly(){assertEquals("stop",VoiceCommand.accept("stop",.9));assertEquals("play it",VoiceCommand.accept("play it",.9));assertEquals("",VoiceCommand.accept("do not stop",.99));assertEquals("",VoiceCommand.accept("[unk]",1));}
 @Test public void uncertainSpeechDoesNothing(){assertEquals("",VoiceCommand.accept("next",.5));assertEquals("",VoiceCommand.accept("again",Double.NaN));assertEquals("",VoiceCommand.accept("",1));}
}
