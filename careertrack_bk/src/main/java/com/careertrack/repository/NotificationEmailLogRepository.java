package com.careertrack.repository;

import java.time.LocalDate;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.careertrack.entity.NotificationEmailLog;

@Repository
public interface NotificationEmailLogRepository
        extends JpaRepository<NotificationEmailLog, Long> {

    boolean existsByApplication_ApplicationIdAndNotificationTypeAndFollowUpDate(
            Long applicationId,
            String notificationType,
            LocalDate followUpDate
    );
}