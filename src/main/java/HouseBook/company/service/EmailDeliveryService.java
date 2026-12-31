package HouseBook.company.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.util.UriUtils;
import java.nio.charset.StandardCharsets;

@Service
public class EmailDeliveryService {
    private final JavaMailSender mailSender;
    private final String from;
    private final String baseUrl;

    public EmailDeliveryService(JavaMailSender mailSender, @Value("${app.mail.from:${spring.mail.username:}}") String from, @Value("${app.base-url:http://localhost:8080}") String baseUrl) {
        this.mailSender = mailSender;
        this.from = from;
        this.baseUrl = baseUrl == null ? "" : baseUrl.trim().replaceAll("/+$", "");
        if (this.baseUrl.isBlank()) {
            throw new IllegalStateException("Configure APP_BASE_URL com o endereço público da aplicação.");
        }
    }

    public void sendVerification(String email, String name, String token) {
        String link = baseUrl + "/user/verify-email?token=" + UriUtils.encodeQueryParam(token, StandardCharsets.UTF_8);
        send(email, "Confirme seu e-mail — The Magic House", "Olá, " + name + "!\n\nPara confirmar seu endereço de e-mail e ativar sua conta The Magic House, abra o link abaixo (válido por 24 horas):\n\n" + link + "\n\nSe você não criou esta conta, ignore esta mensagem.");
    }

    public void sendPasswordReset(String email, String name, String token) {
        String link = baseUrl + "/?resetToken=" + UriUtils.encodeQueryParam(token, StandardCharsets.UTF_8);
        send(email, "Redefinição de senha — The Magic House", "Olá, " + name + "!\n\nRecebemos um pedido para redefinir a senha da sua conta. Use o link abaixo para criar uma nova senha (válido por 30 minutos):\n\n" + link + "\n\nSe você não solicitou a redefinição, ignore esta mensagem. Sua senha atual continuará a mesma.");
    }

    private void send(String to, String subject, String body) {
        if (from == null || from.isBlank()) throw new IllegalStateException("Configure APP_MAIL_FROM para habilitar o envio de e-mails.");
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from); message.setTo(to); message.setSubject(subject); message.setText(body);
        mailSender.send(message);
    }
}
