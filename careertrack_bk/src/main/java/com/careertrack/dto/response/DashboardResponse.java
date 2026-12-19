
package com.careertrack.dto.response;

import java.util.List;

public class DashboardResponse {

    private long totalApplications;
    private long applied;
    private long assessment;
    private long interviewScheduled;
    private long interviewCleared;
    private long offerReceived;
    private long rejected;
    private long joined;

    private List<InterviewResponse> upcomingInterviews;

    public long getTotalApplications() {
        return totalApplications;
    }

    public void setTotalApplications(long totalApplications) {
        this.totalApplications = totalApplications;
    }

    public long getApplied() {
        return applied;
    }

    public void setApplied(long applied) {
        this.applied = applied;
    }

    public long getAssessment() {
        return assessment;
    }

    public void setAssessment(long assessment) {
        this.assessment = assessment;
    }

    public long getInterviewScheduled() {
        return interviewScheduled;
    }

    public void setInterviewScheduled(long interviewScheduled) {
        this.interviewScheduled = interviewScheduled;
    }

    public long getInterviewCleared() {
        return interviewCleared;
    }

    public void setInterviewCleared(long interviewCleared) {
        this.interviewCleared = interviewCleared;
    }

    public long getOfferReceived() {
        return offerReceived;
    }

    public void setOfferReceived(long offerReceived) {
        this.offerReceived = offerReceived;
    }

    public long getRejected() {
        return rejected;
    }

    public void setRejected(long rejected) {
        this.rejected = rejected;
    }

    public long getJoined() {
        return joined;
    }

    public void setJoined(long joined) {
        this.joined = joined;
    }

    public List<InterviewResponse> getUpcomingInterviews() {
        return upcomingInterviews;
    }

    public void setUpcomingInterviews(
            List<InterviewResponse> upcomingInterviews) {
        this.upcomingInterviews = upcomingInterviews;
    }
}
