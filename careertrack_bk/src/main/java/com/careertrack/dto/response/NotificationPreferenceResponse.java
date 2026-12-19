
package com.careertrack.dto.response;

public class NotificationPreferenceResponse {

    private boolean enabled;
    private boolean overdue;
    private boolean today;
    private boolean upcoming;

    public NotificationPreferenceResponse() {
    }

    public NotificationPreferenceResponse(
            boolean enabled,
            boolean overdue,
            boolean today,
            boolean upcoming) {

        this.enabled = enabled;
        this.overdue = overdue;
        this.today = today;
        this.upcoming = upcoming;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public boolean isOverdue() {
        return overdue;
    }

    public boolean isToday() {
        return today;
    }

    public boolean isUpcoming() {
        return upcoming;
    }
}
