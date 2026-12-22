package HouseBook.company.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ImageSnifferTest {

    private static byte[] pad(int... head) {
        byte[] data = new byte[32];
        for (int i = 0; i < head.length; i++) {
            data[i] = (byte) head[i];
        }
        return data;
    }

    @Test
    void detectsJpeg() {
        assertEquals("image/jpeg", ImageSniffer.detect(pad(0xFF, 0xD8, 0xFF, 0xE0)));
    }

    @Test
    void detectsPng() {
        assertEquals("image/png", ImageSniffer.detect(pad(0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A)));
    }

    @Test
    void detectsWebp() {
        assertEquals("image/webp", ImageSniffer.detect(pad('R', 'I', 'F', 'F', 0, 0, 0, 0, 'W', 'E', 'B', 'P')));
    }

    @Test
    void rejectsRiffThatIsNotWebp() {
        assertNull(ImageSniffer.detect(pad('R', 'I', 'F', 'F', 0, 0, 0, 0, 'W', 'A', 'V', 'E')));
    }

    @Test
    void rejectsHtmlSvgAndScriptsDisguisedAsImages() {
        assertNull(ImageSniffer.detect("<html><script>alert(1)</script>".getBytes()));
        assertNull(ImageSniffer.detect("<svg xmlns='http://www.w3.org/2000/svg' onload='x()'/>".getBytes()));
        assertNull(ImageSniffer.detect("GIF89a-fake-gif-header-bytes".getBytes()));
    }

    @Test
    void rejectsNullAndTinyInputs() {
        assertNull(ImageSniffer.detect(null));
        assertNull(ImageSniffer.detect(new byte[0]));
        assertNull(ImageSniffer.detect(new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF}));
    }
}
