package HouseBook.company.config;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.header.HeaderWriter;
import org.springframework.security.web.header.writers.StaticHeadersWriter;

@Configuration
public class SecurityConfig {

    /** Política estrita: só recursos do próprio site (fontes e estilos do Google Fonts são a exceção). */
    static final String CSP = "default-src 'self'; "
            + "script-src 'self'; "
            + "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            + "font-src 'self' https://fonts.gstatic.com data:; "
            + "img-src 'self' data: blob:; "
            + "connect-src 'self'; "
            + "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

    /** O Swagger UI precisa de um pouco mais de liberdade. */
    static final String CSP_DOCS = "default-src 'self'; script-src 'self' 'unsafe-inline'; "
            + "style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; object-src 'none'; frame-ancestors 'none'";

    static String contentSecurityPolicyFor(String path) {
        boolean docs = path != null && (path.startsWith("/swagger-ui") || path.startsWith("/v3/api-docs"));
        return docs ? CSP_DOCS : CSP;
    }

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.csrf(csrf -> csrf.ignoringRequestMatchers("/user/login", "/user/register"))
                .headers(headers -> headers
                        .addHeaderWriter((HeaderWriter) (HttpServletRequest request, jakarta.servlet.http.HttpServletResponse response) ->
                                response.setHeader("Content-Security-Policy", contentSecurityPolicyFor(request.getRequestURI())))
                        .addHeaderWriter(new StaticHeadersWriter("Referrer-Policy", "no-referrer"))
                        .addHeaderWriter(new StaticHeadersWriter("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()"))
                        .addHeaderWriter(new StaticHeadersWriter("Cross-Origin-Opener-Policy", "same-origin"))
                        .addHeaderWriter(new StaticHeadersWriter("Cross-Origin-Resource-Policy", "same-origin"))
                        .addHeaderWriter(new StaticHeadersWriter("X-Permitted-Cross-Domain-Policies", "none")))
                .authorizeHttpRequests(auth -> auth
                        // Páginas e arquivos públicos (tela de login)
                        .requestMatchers("/", "/index.html", "/auth.css", "/auth.js", "/scene.js", "/images/**", "/favicon.ico").permitAll()
                        .requestMatchers("/user/login", "/user/register").permitAll()
                        // A documentação da API agora exige login
                        .anyRequest().authenticated())
                .exceptionHandling(e -> e.authenticationEntryPoint((req, res, ex) -> {
                    String path = req.getRequestURI();
                    if (path.startsWith("/api") || path.startsWith("/user")) {
                        res.sendError(jakarta.servlet.http.HttpServletResponse.SC_UNAUTHORIZED);
                    } else {
                        res.sendRedirect("/");
                    }
                }));
        return http.build();
    }
}
