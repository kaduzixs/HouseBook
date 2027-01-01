package HouseBook.company.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriUtils;

import java.nio.charset.StandardCharsets;
import java.util.Map;

/** Sends account emails through Resend's HTTPS API (no SMTP connection required). */
@Service
public class EmailDeliveryService {
    private static final String RESEND_EMAILS_URL = "https://api.resend.com/emails";

    private final RestClient restClient;
    private final String apiKey;
    private final String from;
    private final String baseUrl;

    public EmailDeliveryService(
            @Value("${app.mail.api-key:}") String apiKey,
            @Value("${app.mail.from:}") String from,
            @Value("${app.base-url:http://localhost:8080}") String baseUrl) {
        this.restClient = RestClient.create();
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.from = from == null ? "" : from.trim();
        this.baseUrl = baseUrl == null ? "" : baseUrl.trim().replaceAll("/+$", "");
        if (this.baseUrl.isBlank()) {
            throw new IllegalStateException("Configure APP_BASE_URL com o endereço público da aplicação.");
        }
    }

    public void sendVerification(String email, String name, String token) {
        String link = baseUrl + "/user/verify-email?token=" + UriUtils.encodeQueryParam(token, StandardCharsets.UTF_8);
        send(email, "Confirme seu e-mail — The Magic House",
                "Olá, " + name + "!\n\nPara confirmar seu endereço de e-mail e ativar sua conta The Magic House, abra o link abaixo (válido por 24 horas):\n\n" + link + "\n\nSe você não criou esta conta, ignore esta mensagem.");
    }

    public void sendPasswordReset(String email, String name, String token) {
        String link = baseUrl + "/?resetToken=" + UriUtils.encodeQueryParam(token, StandardCharsets.UTF_8);
        send(email, "Redefinição de senha — The Magic House",
                "Olá, " + name + "!\n\nRecebemos um pedido para redefinir a senha da sua conta. Use o link abaixo para criar uma nova senha (válido por 30 minutos):\n\n" + link + "\n\nSe você não solicitou a redefinição, ignore esta mensagem. Sua senha atual continuará a mesma.");
    }

    private void send(String to, String subject, String body) {
        if (apiKey.isBlank()) {
            throw new IllegalStateException("Configure RESEND_API_KEY nas variáveis de ambiente do Render.");
        }
        if (from.isBlank()) {
            throw new IllegalStateException("Configure RESEND_FROM com um remetente autorizado no Resend.");
        }

        try {
            restClient.post()
                    .uri(RESEND_EMAILS_URL)
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("Authorization", "Bearer " + apiKey)
                    .body(Map.of("from", from, "to", new String[]{to}, "subject", subject, "text", body))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException ex) {
            // Do not include credentials in the exception or application log.
            throw new IllegalStateException("O Resend recusou o envio do e-mail (HTTP " + ex.getStatusCode().value() + "). Verifique a chave, o remetente e os limites da conta Resend.", ex);
        } catch (org.springframework.web.client.ResourceAccessException ex) {
            throw new IllegalStateException("Não foi possível acessar a API HTTPS do Resend. Tente novamente mais tarde.", ex);
        }
    }
}
