package HouseBook.company.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import HouseBook.company.util.ClientIp;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimithing extends OncePerRequestFilter {

    private static final long MINUTE = Duration.ofMinutes(1).toMillis();
    private static final long HOUR = Duration.ofHours(1).toMillis();

    private static final Limit LOGIN_LIMIT = new Limit(5, MINUTE);
    private static final Limit REGISTER_LIMIT = new Limit(3, HOUR);
    private static final Limit RECOVERY_LIMIT = new Limit(5, HOUR);
    private static final Limit GENERAL_LIMIT = new Limit(120, MINUTE);
    // Cada cartão de livro pede uma imagem; uma grade de 32 capas não pode gastar o limite das demais rotas.
    private static final Limit COVER_LIMIT = new Limit(600, MINUTE);
    private static final String COVER_PATH = "/api/books/cover/";

    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    /** Ligue (TRUST_PROXY=true) apenas atrás de um proxy confiável, como o Render. */
    @Value("${housebook.security.trust-proxy:false}")
    private boolean trustProxy;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {

        String path = request.getRequestURI();
        if (isStaticResource(path)) {
            filterChain.doFilter(request, response);
            return;
        }

        Limit limit = resolveLimit(request);
        String clientIp = ClientIp.resolve(request.getRemoteAddr(), request.getHeader("X-Forwarded-For"), trustProxy);
        String key = clientIp + ":" + resolveGroup(request);
        long now = System.currentTimeMillis();

        Window window = windows.compute(key, (ignored, current) -> current == null || now >= current.resetAt ? new Window(now + limit.windowMillis) : current);

        synchronized (window) {
            if (window.requests >= limit.maxRequests) {
                long retryAfterMillis = Math.max(1, window.resetAt - now);
                long retryAfterSeconds = Math.max(1,
                        (long) Math.ceil(retryAfterMillis / 1000.0));

                response.setStatus(429);
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.setCharacterEncoding("UTF-8");
                response.setHeader("Retry-After", String.valueOf(retryAfterSeconds));
                response.setHeader("X-RateLimit-Limit", String.valueOf(limit.maxRequests));
                response.setHeader("X-RateLimit-Remaining", "0");
                response.setHeader("X-RateLimit-Reset", String.valueOf((window.resetAt + 999) / 1000));

                response.getWriter().write("{\"status\":429," + "\"message\":\"Limite de requisições excedido. Tente novamente mais tarde.\"," + "\"retryAfterSeconds\":" + retryAfterSeconds + "}");                return;
            }

            window.requests++;
            response.setHeader("X-RateLimit-Limit", String.valueOf(limit.maxRequests));
            response.setHeader("X-RateLimit-Remaining", String.valueOf(limit.maxRequests - window.requests));
            response.setHeader("X-RateLimit-Reset", String.valueOf((window.resetAt + 999) / 1000));
        }

        if (windows.size() > 10_000) {
            windows.entrySet().removeIf(entry -> now >= entry.getValue().resetAt);
        }

        filterChain.doFilter(request, response);
    }

    private Limit resolveLimit(HttpServletRequest request) {
        String path = request.getRequestURI();
        if ("POST".equalsIgnoreCase(request.getMethod()) && "/user/login".equals(path)) {
            return LOGIN_LIMIT;
        }
        if ("POST".equalsIgnoreCase(request.getMethod()) && "/user/register".equals(path)) {
            return REGISTER_LIMIT;
        }
        if ("POST".equalsIgnoreCase(request.getMethod()) && ("/user/forgot-password".equals(path) || "/user/reset-password".equals(path))) {
            return RECOVERY_LIMIT;
        }
        if (path.startsWith(COVER_PATH)) {
            return COVER_LIMIT;
        }
        return GENERAL_LIMIT;
    }

    private String resolveGroup(HttpServletRequest request) {
        String path = request.getRequestURI();
        if ("/user/login".equals(path) && "POST".equalsIgnoreCase(request.getMethod())) {
            return "login";
        }
        if ("/user/register".equals(path) && "POST".equalsIgnoreCase(request.getMethod())) {
            return "register";
        }
        if (("/user/forgot-password".equals(path) || "/user/reset-password".equals(path)) && "POST".equalsIgnoreCase(request.getMethod())) {
            return "account-recovery";
        }
        if (path.startsWith(COVER_PATH)) {
            return "cover";
        }
        return "general";
    }

    private boolean isStaticResource(String path) {
        return path.equals("/") || path.endsWith(".html") || path.endsWith(".css") || path.endsWith(".js") || path.endsWith(".ico") || path.startsWith("/images/") || path.startsWith("/assets/");
    }

    private record Limit(int maxRequests, long windowMillis) {}

    private static final class Window {
        private int requests;
        private final long resetAt;

        private Window(long resetAt) {
            this.resetAt = resetAt;
        }
    }
}