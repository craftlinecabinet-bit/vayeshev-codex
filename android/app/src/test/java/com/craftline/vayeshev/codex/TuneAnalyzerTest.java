package com.craftline.vayeshev.codex;
import org.junit.Test;
import static org.junit.Assert.*;
public class TuneAnalyzerTest {
 @Test public void pitchTracksFundamental(){float[] a=tone(220,1.2);TuneAnalyzer.Features f=TuneAnalyzer.features(a);assertEquals(220,f.medianHz,8);assertTrue(f.coverage>.7);}
 @Test public void changingKeyDoesNotCountAsWrong(){TuneAnalyzer.Result r=TuneAnalyzer.compare(TuneAnalyzer.features(tone(180,2)),TuneAnalyzer.features(tone(240,2)),new double[][]{{0,1},{1,2}},3);assertTrue(r.reliable);assertEquals(0,r.flags.length);}
 @Test public void silenceNeverReceivesGoodGrade(){TuneAnalyzer.Result r=TuneAnalyzer.compare(TuneAnalyzer.features(tone(200,2)),TuneAnalyzer.features(new float[32000]),new double[][]{{0,1},{1,2}},3);assertFalse(r.reliable);assertEquals(0,r.flags.length);}
 @Test public void localMelodyErrorIsLocalized(){int n=400;TuneAnalyzer.Features a=fixture(n),b=fixture(n);for(int i=100;i<200;i++)b.pitch[i]+=8;TuneAnalyzer.Result r=TuneAnalyzer.compare(a,b,new double[][]{{0,1},{1,2},{2,3},{3,4}},3);assertTrue(r.reliable);assertTrue(java.util.Arrays.stream(r.flags).anyMatch(i->i==1));assertTrue(r.flags.length<=3);}
 @Test public void durationChangesGloballyAreNormalized(){TuneAnalyzer.Result r=TuneAnalyzer.compare(fixture(400),fixture(600),new double[][]{{0,1},{1,2},{2,3},{3,4}},3);assertTrue(r.reliable);assertEquals(0,r.flags.length);}
 static float[] tone(double hz,double seconds){float[] a=new float[(int)(16000*seconds)];for(int i=0;i<a.length;i++)a[i]=(float)(.25*Math.sin(2*Math.PI*hz*i/16000)+.08*Math.sin(4*Math.PI*hz*i/16000));return a;}
 static TuneAnalyzer.Features fixture(int n){TuneAnalyzer.Features f=new TuneAnalyzer.Features(n);f.coverage=1;f.medianHz=180;for(int i=0;i<n;i++){f.voiced[i]=true;f.pitch[i]=2*Math.sin(i/(double)n*8*Math.PI);f.energy[i]=1;for(int k=0;k<13;k++)f.mfcc[i][k]=Math.sin(i/(double)n*(k+1)*3);}return f;}
}
