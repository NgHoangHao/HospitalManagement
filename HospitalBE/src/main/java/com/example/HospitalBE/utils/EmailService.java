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

    public void sendOtpEmail(
            String toEmail,
            String otp,
            String type
    ) throws MessagingException {

        String subject;
        String action;

        if ("LOGIN".equalsIgnoreCase(type)) {
            subject = "Your Login OTP";
            action = "đăng nhập";
        } else if ("REGISTER".equalsIgnoreCase(type)) {
            subject = "Your Register OTP";
            action = "đăng ký tài khoản";
        } else if ("FORGOT_PASSWORD".equalsIgnoreCase(type)) {
            subject = "Your Password Reset OTP";
            action = "đặt lại mật khẩu";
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
                    Hospital Management
                </h2>

                <h3>Xác thực email</h3>

                <p>
                  Sử dụng mã OTP bên dưới để %s.
                </p>

                <div style="
                    padding: 24px;
                    text-align: center;
                    background: #f0f7fa;
                    border-radius: 8px;
                ">
                  <p style="color: #64748b;">
                    Mã xác thực OTP
                  </p>

                  <div style="
                      font-size: 32px;
                      font-weight: bold;
                      letter-spacing: 8px;
                      color: #176B87;
                  ">%s</div>

                  <p style="color: #64748b; font-size: 13px;">
                    Mã có hiệu lực trong 5 phút.
                  </p>

                  <p style="margin-top: 20px;">
                    <span style="
                        display: inline-block;
                        padding: 12px 24px;
                        background: #176B87;
                        color: #ffffff;
                        border-radius: 6px;
                        font-weight: bold;
                    ">Sao chép mã OTP thủ công</span>
                  </p>
                </div>

                <p style="font-size: 13px; color: #64748b;">
                  Nếu bạn không thực hiện yêu cầu này,
                  vui lòng bỏ qua email.
                </p>
              </div>
            </body>
            </html>
            """.formatted(action, otp);

        MimeMessage message = mailSender.createMimeMessage();

        MimeMessageHelper helper = new MimeMessageHelper(
                message, true, "UTF-8"
        );

        helper.setTo(toEmail);
        helper.setSubject(subject);
        helper.setText(html, true);

        mailSender.send(message);
    }

    public void sendSetupPasswordEmail(String toEmail, String tempPassword, String token) {
        SimpleMailMessage message = new SimpleMailMessage();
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
