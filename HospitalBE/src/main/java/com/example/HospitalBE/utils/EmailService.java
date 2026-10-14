package com.example.HospitalBE.utils;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @org.springframework.beans.factory.annotation.Value("${app.frontend-url:http://localhost:3000}")
    private String frontendUrl;

    public void sendOtpEmail(String toEmail, String otp, String type) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        String subject;
        String content;
        if ("LOGIN".equalsIgnoreCase(type)) {
            subject = "Your Login OTP";
            content = "Your OTP for login is: " + otp;
        } else if ("REGISTER".equalsIgnoreCase(type)) {
            subject = "Your Register OTP";
            content = "Your OTP for register is: " + otp;
        } else if ("FORGOT_PASSWORD".equalsIgnoreCase(type)) {
            subject = "Your Password Reset OTP";
            content = "Your OTP for password reset is: " + otp;
        } else {
            throw new IllegalArgumentException("Invalid OTP type: " + type);
        }
        message.setSubject(subject);
        message.setText(content + "\nThis OTP is valid for 5 minutes.");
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
