
package com.careertrack.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.careertrack.entity.JobApplication;
import com.careertrack.entity.NotificationEmailLog;
import com.careertrack.entity.NotificationPreference;
import com.careertrack.entity.User;
import com.careertrack.repository.ApplicationRepository;
import com.careertrack.repository.NotificationEmailLogRepository;
import com.careertrack.repository.NotificationPreferenceRepository;
import com.careertrack.repository.UserRepository;

@Service
public class FollowUpEmailScheduler {

    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;
    private final NotificationPreferenceRepository preferenceRepository;
    private final NotificationEmailLogRepository emailLogRepository;
    private final EmailService emailService;

    public FollowUpEmailScheduler(
            UserRepository userRepository,
            ApplicationRepository applicationRepository,
            NotificationPreferenceRepository preferenceRepository,
            NotificationEmailLogRepository emailLogRepository,
            EmailService emailService) {

        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.preferenceRepository = preferenceRepository;
        this.emailLogRepository = emailLogRepository;
        this.emailService = emailService;
    }

    // Automatically runs every day at 9 AM Indian time.
    @Scheduled(cron = "0 0 9 * * *", zone = "Asia/Kolkata")
    public void sendFollowUpReminders() {

        LocalDate today = LocalDate.now();

        List<User> users = userRepository.findAll();

        for (User user : users) {
            processUserReminders(user, today);
        }
    }

    // Manual test: processes only the specified user's reminders.
    public void sendFollowUpRemindersForUser(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new IllegalArgumentException("User not found"));

        processUserReminders(user, LocalDate.now());
    }

    private void processUserReminders(User user, LocalDate today) {

        if (user.getEmail() == null || user.getEmail().isBlank()) {
            return;
        }

        Optional<NotificationPreference> preferenceOptional =
                preferenceRepository.findByUser(user);

        NotificationPreference preference =
                preferenceOptional.orElse(null);

        boolean enabled = preference == null || preference.isEnabled();

        if (!enabled) {
            return;
        }

        List<JobApplication> applications =
                applicationRepository.findByUser(user);

        for (JobApplication application : applications) {

            LocalDate followUpDate = application.getFollowUpDate();

            if (followUpDate == null || application.isFollowUpCompleted()) {
                continue;
            }

            String reminderType = null;

            if (followUpDate.isBefore(today)
                    && (preference == null || preference.isOverdue())) {

                reminderType = "OVERDUE";

            } else if (followUpDate.isEqual(today)
                    && (preference == null || preference.isToday())) {

                reminderType = "DUE TODAY";

            } else if (followUpDate.isAfter(today)
                    && !followUpDate.isAfter(today.plusDays(7))
                    && (preference == null || preference.isUpcoming())) {

                reminderType = "UPCOMING";
            }

            if (reminderType == null) {
                continue;
            }

            Long applicationId = application.getApplicationId();

            boolean alreadySent =
                    emailLogRepository
                        .existsByApplication_ApplicationIdAndNotificationTypeAndFollowUpDate(
                                applicationId,
                                reminderType,
                                followUpDate
                        );

            if (alreadySent) {
                continue;
            }

            try {
                emailService.sendFollowUpReminder(
                        user.getEmail(),
                        user.getName(),
                        application,
                        reminderType
                );

                NotificationEmailLog log = new NotificationEmailLog();
                log.setApplication(application);
                log.setNotificationType(reminderType);
                log.setFollowUpDate(followUpDate);

                emailLogRepository.save(log);

                System.out.println(
                        "Reminder email sent: "
                        + user.getEmail()
                        + " | "
                        + application.getCompanyName()
                        + " | "
                        + reminderType
                );

            } catch (Exception exception) {
                System.err.println(
                        "Failed to send reminder for application "
                        + applicationId + ": "
                        + exception.getMessage()
                );
            }
        }
    }
}
