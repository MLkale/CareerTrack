
package com.careertrack.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.careertrack.entity.JobApplication;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from:}")
    private String fromEmail;

    @Value("${app.mail.enabled:false}")
    private boolean mailEnabled;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }
    

public void sendTestEmail(String recipient, String userName) {

    if (!mailEnabled) {
        throw new IllegalStateException(
                "Email sending is disabled. Check app.mail.enabled."
        );
    }

    if (fromEmail == null || fromEmail.isBlank()) {
        throw new IllegalStateException(
                "Email sender is not configured. Check MAIL_USERNAME."
        );
    }

    SimpleMailMessage message = new SimpleMailMessage();

    message.setFrom(fromEmail);
    message.setTo(recipient);
    message.setSubject("CareerTrack - Email Configuration Test");

    message.setText(
            "Hello " + userName + ",\n\n"
            + "Congratulations!\n\n"
            + "Your CareerTrack email notification system "
            + "is configured successfully.\n\n"
            + "You can now receive job application follow-up "
            + "reminders through email.\n\n"
            + "Regards,\n"
            + "CareerTrack Team"
    );

    mailSender.send(message);
}


    public void sendFollowUpReminder(
            String recipient,
            String userName,
            JobApplication application,
            String reminderType) {

        if (!mailEnabled) {
            System.out.println(
                "Email sending is disabled. Reminder skipped for: "
                + recipient
            );
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(fromEmail);
        message.setTo(recipient);
        message.setSubject("CareerTrack - Job Follow-up Reminder");

        String body = "Hello " + userName + ",\n\n"
                + "This is your CareerTrack job application follow-up reminder.\n\n"
                + "Company: " + application.getCompanyName() + "\n"
                + "Job Role: " + application.getJobRole() + "\n"
                + "Follow-up Date: " + application.getFollowUpDate() + "\n"
                + "Reminder: " + reminderType + "\n\n"
                + "Please log in to CareerTrack to manage your application.\n\n"
                + "Regards,\nCareerTrack Team";

        message.setText(body);

        mailSender.send(message);
    }
}
