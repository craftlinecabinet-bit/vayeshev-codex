package com.craftline.vayeshev.codex;
import java.util.*;
final class VoiceCommand {
 static String accept(String text,double confidence){String s=text.trim().toLowerCase(Locale.US);return Double.isFinite(confidence)&&confidence>=.8&&Arrays.asList("again","next","play it","stop").contains(s)?s:"";}
}
