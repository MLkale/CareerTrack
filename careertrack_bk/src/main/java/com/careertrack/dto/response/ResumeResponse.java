
package com.careertrack.dto.response;

import java.time.LocalDateTime;

public class ResumeResponse {

    private Long resumeId;
    private String fileName;
    private LocalDateTime uploadedAt;

    public ResumeResponse() {
    }

    public ResumeResponse(
            Long resumeId,
            String fileName,
            LocalDateTime uploadedAt) {

        this.resumeId = resumeId;
        this.fileName = fileName;
        this.uploadedAt = uploadedAt;
    }

    public Long getResumeId() {
        return resumeId;
    }

    public void setResumeId(Long resumeId) {
        this.resumeId = resumeId;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public void setUploadedAt(LocalDateTime uploadedAt) {
        this.uploadedAt = uploadedAt;
    }
}
