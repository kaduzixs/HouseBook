package HouseBook.company.util;

/** Identifica JPG, PNG e WEBP pelos primeiros bytes, sem confiar no Content-Type enviado pelo cliente. */
public final class ImageSniffer {

    private ImageSniffer() {
    }

    /** @return "image/jpeg", "image/png", "image/webp" ou {@code null} se não for uma dessas imagens. */
    public static String detect(byte[] d) {
        if (d == null || d.length < 12) {
            return null;
        }
        if ((d[0] & 0xFF) == 0xFF && (d[1] & 0xFF) == 0xD8 && (d[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        if ((d[0] & 0xFF) == 0x89 && d[1] == 'P' && d[2] == 'N' && d[3] == 'G'
                && d[4] == 0x0D && d[5] == 0x0A && d[6] == 0x1A && d[7] == 0x0A) {
            return "image/png";
        }
        if (d[0] == 'R' && d[1] == 'I' && d[2] == 'F' && d[3] == 'F'
                && d[8] == 'W' && d[9] == 'E' && d[10] == 'B' && d[11] == 'P') {
            return "image/webp";
        }
        return null;
    }
}
