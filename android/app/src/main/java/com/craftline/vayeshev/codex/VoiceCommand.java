package com.craftline.vayeshev.codex;
import java.util.*;
final class VoiceCommand {
 private static final Map<String,String> PHRASES=new LinkedHashMap<>();
 static {String[][] groups={{"next","next","play next","play the next one","skip","skip this one"},{"again","again","repeat","repeat that","lets repeat","try again"},{"play it","play it","play it again","play that again","hear it again"},{"stop","stop","stop practice","stop the session"},{"pause","pause","pause practice"},{"continue","continue","resume","keep going"}};for(String[] group:groups)for(int i=1;i<group.length;i++){PHRASES.put(group[i],group[0]);PHRASES.put("okay "+group[i],group[0]);PHRASES.put("please "+group[i],group[0]);}}
 static String grammar(){StringJoiner s=new StringJoiner(",","[","]");for(String phrase:PHRASES.keySet())s.add("\""+phrase+"\"");s.add("\"[unk]\"");return s.toString();}
 static String accept(String text,double confidence){String s=text.trim().toLowerCase(Locale.US).replace("'","");return Double.isFinite(confidence)&&confidence>=.8?PHRASES.getOrDefault(s,""):"";}
}
