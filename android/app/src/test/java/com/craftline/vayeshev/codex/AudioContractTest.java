package com.craftline.vayeshev.codex;
import org.junit.Test;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import static org.junit.Assert.*;
public class AudioContractTest {
 @Test public void exactThreeSecondWaveHeader(){byte[] h=AudioContract.wavHeader(96000); ByteBuffer b=ByteBuffer.wrap(h).order(ByteOrder.LITTLE_ENDIAN);assertEquals(44,h.length);assertEquals(96036,b.getInt(4));assertEquals(16000,b.getInt(24));assertEquals(32000,b.getInt(28));assertEquals(96000,b.getInt(40));assertEquals(1,b.getShort(22));assertEquals(16,b.getShort(34));}
 @Test public void validSlice(){assertTrue(AudioContract.validSlice(6,15,200));assertTrue(AudioContract.validSlice(0,3,3));}
 @Test public void rejectUnsafeSlices(){assertFalse(AudioContract.validSlice(-1,3,200));assertFalse(AudioContract.validSlice(3,3,200));assertFalse(AudioContract.validSlice(0,201,200));assertFalse(AudioContract.validSlice(Double.NaN,3,200));assertFalse(AudioContract.validSlice(0,Double.POSITIVE_INFINITY,200));assertFalse(AudioContract.validSlice(0,46,200));}
}
