package com.craftline.vayeshev.codex;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
final class AudioContract {
 static boolean validSlice(double start,double end,double duration){return Double.isFinite(start)&&Double.isFinite(end)&&start>=0&&end>start&&end-start<=45&&end<=duration;}
 static byte[] wavHeader(int bytes){ByteBuffer b=ByteBuffer.allocate(44).order(ByteOrder.LITTLE_ENDIAN);b.put("RIFF".getBytes(StandardCharsets.US_ASCII)).putInt(bytes+36).put("WAVEfmt ".getBytes(StandardCharsets.US_ASCII)).putInt(16).putShort((short)1).putShort((short)1).putInt(16000).putInt(32000).putShort((short)2).putShort((short)16).put("data".getBytes(StandardCharsets.US_ASCII)).putInt(bytes);return b.array();}
}
