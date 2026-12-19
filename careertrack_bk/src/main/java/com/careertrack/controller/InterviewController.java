
package com.careertrack.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.careertrack.dto.request.InterviewRequest;
import com.careertrack.dto.response.InterviewResponse;
import com.careertrack.service.InterviewService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/interviews")
public class InterviewController {

    private final InterviewService interviewService;

    public InterviewController(InterviewService interviewService) {
        this.interviewService = interviewService;
    }

    @PostMapping
    public ResponseEntity<InterviewResponse> createInterview(
            @Valid @RequestBody InterviewRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(interviewService.createInterview(request));
    }

    @GetMapping
    public ResponseEntity<List<InterviewResponse>> getAllInterviews() {

        return ResponseEntity.ok(
                interviewService.getAllInterviews());
    }

    @GetMapping("/{id}")
    public ResponseEntity<InterviewResponse> getInterviewById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                interviewService.getInterviewById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<InterviewResponse> updateInterview(
            @PathVariable Long id,
            @Valid @RequestBody InterviewRequest request) {

        return ResponseEntity.ok(
                interviewService.updateInterview(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInterview(
            @PathVariable Long id) {

        interviewService.deleteInterview(id);
        return ResponseEntity.noContent().build();
    }
}
