package com.example.HospitalBE.utils;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @org.springframework.beans.factory.annotation.Value("${app.frontend-url:http://localhost:3000}")
    private String frontendUrl;

    // Defaulted so a missing spring.mail.username does not fail application startup;
    // the mail server will reject an invalid sender only when a mail is actually sent.
    @org.springframework.beans.factory.annotation.Value("${spring.mail.username:no-reply@localhost}")
    private String mailFrom;

    public void sendOtpEmail(String toEmail, String otp, String type) throws MessagingException {
        String subject;
        String action;
        if ("LOGIN".equalsIgnoreCase(type)) {
            subject = "Your Login OTP";
            action = "login";
        } else if ("REGISTER".equalsIgnoreCase(type)) {
            subject = "Your Register OTP";
            action = "register account";
        } else if ("FORGOT_PASSWORD".equalsIgnoreCase(type)) {
            subject = "Your Password Reset OTP";
            action = "reset password";
        } else {
            throw new IllegalArgumentException(
                    "Invalid OTP type: " + type
            );
        }
        String html = """
            <!DOCTYPE html>
            <html>
            <body style="
                margin: 0;
                padding: 24px;
                background-color: #f4f7fb;
                font-family: Arial, sans-serif;
            ">
              <div style="
                  max-width: 480px;
                  margin: auto;
                  padding: 28px;
                  background: #ffffff;
                  border-radius: 12px;
              ">
                <h2 style="color: #176B87;">
                    SMARTCARE HMS
                </h2>

                <h3>Email verification</h3>

                <p>
                  Use the OTP code below to %s.
                </p>

                <div style="
                    padding: 24px;
                    text-align: center;
                    background: #f0f7fa;
                    border-radius: 8px;
                ">
                  <p style="color: #64748b;">
                    OTP verification code
                  </p>

                  <div style="
                      font-size: 32px;
                      font-weight: bold;
                      letter-spacing: 8px;
                      color: #176B87;
                  ">%s</div>

                  <p style="color: #64748b; font-size: 13px;">
                    The code is valid for 5 minutes.
                  </p>

                  <p style="margin-top: 20px;">
                    <span style="
                        display: inline-block;
                        padding: 12px 24px;
                        background: #176B87;
                        color: #ffffff;
                        border-radius: 6px;
                        font-weight: bold;
                    ">Manually copy the OTP code</span>
                  </p>
                </div>

                <p style="font-size: 13px; color: #64748b;">
                  If you did not make this request,
                  please disregard this email.
                </p>
              </div>
            </body>
            </html>
            """.formatted(action, otp);
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(mailFrom);
        helper.setTo(toEmail);
        helper.setSubject(subject);
        helper.setText(html, true);
        mailSender.send(message);
    }

    public void sendSetupPasswordEmail(String toEmail, String tempPassword, String token) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailFrom);
        message.setTo(toEmail);
        message.setSubject("Welcome to Hospital Management System - Activate Your Account");
        String link = frontendUrl + "/set-password?token=" + token;
        message.setText("Welcome! Your account has been created.\n" +
                "Username/Email: " + toEmail + "\n" +
                "Temporary Password: " + tempPassword + "\n\n" +
                "Please click the link below to activate your account and set a new password:\n" +
                link + "\n\n" +
                "This link is valid for 30 minutes.");
        mailSender.send(message);
    }
}
