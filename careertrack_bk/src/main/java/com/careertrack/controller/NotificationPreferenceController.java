package com.careertrack.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.careertrack.dto.request.NotificationPreferenceRequest;
import com.careertrack.dto.response.NotificationPreferenceResponse;
import com.careertrack.service.NotificationPreferenceService;

@RestController
@RequestMapping("/api/notifications/preferences")
public class NotificationPreferenceController {

    private final NotificationPreferenceService preferenceService;

    public NotificationPreferenceController(
            NotificationPreferenceService preferenceService) {

        this.preferenceService = preferenceService;
    }

    @GetMapping
    public ResponseEntity<NotificationPreferenceResponse> getPreferences() {

        return ResponseEntity.ok(
                preferenceService.getPreferences()
        );
    }

    @PutMapping
    public ResponseEntity<NotificationPreferenceResponse> savePreferences(
            @RequestBody NotificationPreferenceRequest request) {

        return ResponseEntity.ok(
                preferenceService.savePreferences(request)
        );
    }
}
