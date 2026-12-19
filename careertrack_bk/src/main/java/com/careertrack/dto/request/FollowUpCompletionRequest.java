package com.careertrack.dto.request;

public class FollowUpCompletionRequest {

    private boolean completed;

    public FollowUpCompletionRequest() {
    }

    public boolean isCompleted() {
        return completed;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }
}
