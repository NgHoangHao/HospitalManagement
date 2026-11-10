package com.example.HospitalBE.utils;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import com.example.HospitalBE.appointment.dto.response.AppointmentReminderResponse;
import org.springframework.web.util.HtmlUtils;
import java.time.format.DateTimeFormatter;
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

    public void sendAppointmentReminderEmail(AppointmentReminderResponse info) throws MessagingException {
        DateTimeFormatter dateFormat = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        DateTimeFormatter timeFormat = DateTimeFormatter.ofPattern("HH:mm");
        String room = info.getRoomName() != null ? info.getRoomName() : "To be announced";
        String floor = info.getFloor() != null ? info.getFloor() : "-";
        String html = """
            <!DOCTYPE html>
            <html>
            <body style="margin: 0; padding: 24px; background-color: #f4f7fb; font-family: Arial, sans-serif;">
              <div style="max-width: 480px; margin: auto; padding: 28px; background: #ffffff; border-radius: 12px;">
                <h2 style="color: #176B87;">SMARTCARE HMS</h2>
                <h3>Appointment reminder</h3>
                <p>Hello %s, you have an appointment tomorrow. Details:</p>
                <table style="width: 100%%; border-collapse: collapse; font-size: 14px;">
                  <tr><td style="padding: 6px 0; color: #64748b;">Date</td><td><b>%s</b></td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Time</td><td><b>%s - %s</b></td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Doctor</td><td>%s</td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Department</td><td>%s</td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Room</td><td>%s</td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Floor</td><td>%s</td></tr>
                </table>
                <p style="font-size: 13px; color: #64748b;">
                  Please arrive a few minutes early and bring your identification documents.
                </p>
              </div>
            </body>
            </html>
            """.formatted(
                HtmlUtils.htmlEscape(info.getPatientName() != null ? info.getPatientName() : "there"),
                info.getStartTime().format(dateFormat),
                info.getStartTime().format(timeFormat),
                info.getEndTime().format(timeFormat),
                HtmlUtils.htmlEscape(info.getDoctorName()),
                HtmlUtils.htmlEscape(info.getDepartmentName()),
                HtmlUtils.htmlEscape(room),
                HtmlUtils.htmlEscape(floor));
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(mailFrom);
        helper.setTo(info.getPatientEmail());
        helper.setSubject("Appointment reminder - " + info.getStartTime().format(dateFormat)
                + " " + info.getStartTime().format(timeFormat));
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
