package com.careertrack.entity;

import java.time.LocalDate;

import jakarta.persistence.*;

@Entity
@Table(
    name = "notification_email_logs",
    uniqueConstraints = {
        @UniqueConstraint(
            columnNames = {
                "application_id",
                "notification_type",
                "follow_up_date"
            }
        )
    }
)
public class NotificationEmailLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long logId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false)
    private JobApplication application;

    @Column(name = "notification_type", nullable = false)
    private String notificationType;

    @Column(name = "follow_up_date", nullable = false)
    private LocalDate followUpDate;

    public Long getLogId() {
        return logId;
    }

    public void setLogId(Long logId) {
        this.logId = logId;
    }

    public JobApplication getApplication() {
        return application;
    }

    public void setApplication(JobApplication application) {
        this.application = application;
    }

    public String getNotificationType() {
        return notificationType;
    }

    public void setNotificationType(String notificationType) {
        this.notificationType = notificationType;
    }

    public LocalDate getFollowUpDate() {
        return followUpDate;
    }

    public void setFollowUpDate(LocalDate followUpDate) {
        this.followUpDate = followUpDate;
    }
}