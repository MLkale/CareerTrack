
package com.careertrack.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.careertrack.dto.request.ProfileRequest;
import com.careertrack.dto.response.ProfileResponse;
import com.careertrack.service.ProfileService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    // Create Profile
    @PostMapping
    public ResponseEntity<ProfileResponse> createProfile(
            @Valid @RequestBody ProfileRequest request) {

        ProfileResponse response =
                profileService.createProfile(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Get Profile
    @GetMapping
    public ResponseEntity<ProfileResponse> getProfile() {

        ProfileResponse response =
                profileService.getProfile();

        return ResponseEntity.ok(response);
    }

    // Update Profile
    @PutMapping
    public ResponseEntity<ProfileResponse> updateProfile(
            @Valid @RequestBody ProfileRequest request) {

        ProfileResponse response =
                profileService.updateProfile(request);

        return ResponseEntity.ok(response);
    }
}
