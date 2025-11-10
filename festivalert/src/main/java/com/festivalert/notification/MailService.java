package com.festivalert.notification;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class MailService {

    @Autowired
    private JavaMailSender mailSender; // <-- This is the core object for sending mail!
    
    // NOTE: This should match the spring.mail.username from application.properties
    private static final String FROM_EMAIL = "YOUR_GMAIL_ADDRESS@gmail.com"; 

    // 1. Method for immediate confirmation (called by EventController)
    public void sendEventConfirmation(String toEmail, String eventName, String eventDate) {
        SimpleMailMessage message = new SimpleMailMessage();
        
        message.setFrom(FROM_EMAIL);
        message.setTo(toEmail);
        message.setSubject("✅ Confirmed: Your event '" + eventName + "' has been added!");
        message.setText(
            "Hello!\n\n" + 
            "Your event, " + eventName + ", has been successfully scheduled.\n" +
            "It is set for the date: " + eventDate + ".\n\n" +
            "We will send a reminder a week before the event date.\n\n" +
            "Happy Planning!"
        );
        
        try {
            mailSender.send(message);
            System.out.println("LOG: Successfully sent real confirmation email to: " + toEmail);
        } catch (Exception e) {
            System.err.println("ERROR: Failed to send confirmation email. Check application.properties! Error: " + e.getMessage());
        }
    }

    // 2. Method for scheduled reminders (called by NotificationScheduler)
    public void sendEventReminder(String toEmail, String eventName, String eventDate) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(FROM_EMAIL);
        message.setTo(toEmail);
        message.setSubject("🔔 REMINDER: Your event '" + eventName + "' is coming soon!");
        message.setText(
            "Hello!\n\n" + 
            "This is your Festivalert reminder that your event, " + eventName + ", is coming up on: " + eventDate + ".\n" +
            "Time to get ready!\n\n" +
            "Festivalert Team"
        );
        
        try {
            mailSender.send(message);
            System.out.println("LOG: Successfully sent real scheduled reminder to: " + toEmail);
        } catch (Exception e) {
            System.err.println("ERROR: Failed to send scheduled reminder. Check application.properties! Error: " + e.getMessage());
        }
    }
}