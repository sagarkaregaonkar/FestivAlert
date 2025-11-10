package com.festivalert.notification;

import com.festivalert.event.Event;
import com.festivalert.event.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class NotificationScheduler {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private MailService mailService;

    // This job runs every day at 8:00 AM (0 0 8 * * *)
    // Check Cron documentation for different schedules
    @Scheduled(cron = "0 0 8 * * *") 
    public void sendUpcomingEventReminders() {
        LocalDate today = LocalDate.now();
        // Check for events happening in the next 7 days
        LocalDate reminderDate = today.plusDays(7); 
        
        // Find events whose date is between today and the reminder date
        // NOTE: Oracle DB dates may require specific handling based on JDBC version/setup
        List<Event> upcomingEvents = eventRepository.findByDateBetween(today.plusDays(1), reminderDate);

        if (upcomingEvents.isEmpty()) {
            System.out.println("Scheduler: No events found between " + today.plusDays(1) + " and " + reminderDate);
            return;
        }

        System.out.println("Scheduler: Found " + upcomingEvents.size() + " events to send reminders for.");

        for (Event event : upcomingEvents) {
            // Send the email using the associated user's email
            String userEmail = event.getUser().getEmail(); // Requires FetchType.EAGER or explicit join in repository if LAZY
            
            mailService.sendEventReminder(
                userEmail, 
                event.getName(), 
                event.getDate().toString()
            );
        }
    }
}