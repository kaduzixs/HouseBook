package HouseBook.company.util;

/** Descobre o IP do cliente para o limitador de requisições. */
public final class ClientIp {

    private ClientIp() {
    }

    /**
     * Atrás de um proxy (Render, Nginx...) {@code remoteAddr} é sempre o do proxy. Só com {@code trustProxy}
     * ligado usamos o X-Forwarded-For, e pegamos o ÚLTIMO endereço (o que o proxy confiável acrescentou),
     * porque os anteriores podem ser forjados pelo cliente.
     */
    public static String resolve(String remoteAddr, String forwardedFor, boolean trustProxy) {
        String fallback = remoteAddr == null || remoteAddr.isBlank() ? "unknown" : remoteAddr;
        if (!trustProxy || forwardedFor == null || forwardedFor.isBlank()) {
            return fallback;
        }
        String[] parts = forwardedFor.split(",");
        String last = parts[parts.length - 1].trim();
        if (last.isEmpty() || last.length() > 45 || !last.matches("[0-9A-Fa-f:.]+")) {
            return fallback;
        }
        return last;
    }
}
