
package com.careertrack.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.careertrack.dto.request.ProfileRequest;
import com.careertrack.dto.response.ProfileResponse;
import com.careertrack.entity.Profile;
import com.careertrack.entity.User;
import com.careertrack.repository.ProfileRepository;
import com.careertrack.repository.UserRepository;

@Service
@Transactional
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;

    public ProfileService(
            ProfileRepository profileRepository,
            UserRepository userRepository) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    // Get currently authenticated user
    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    // Create candidate profile
    public ProfileResponse createProfile(ProfileRequest request) {

        User user = getCurrentUser();

        if (profileRepository.existsByUser(user)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Profile already exists"
            );
        }

        Profile profile = new Profile();

        profile.setUser(user);
        mapRequestToProfile(request, profile);

        Profile savedProfile = profileRepository.save(profile);

        return mapToResponse(savedProfile);
    }

    // Get candidate profile
    @Transactional(readOnly = true)
    public ProfileResponse getProfile() {

        User user = getCurrentUser();

        Profile profile = profileRepository.findByUser(user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Profile not found. Please create your profile."
                ));

        return mapToResponse(profile);
    }

    // Update candidate profile
    public ProfileResponse updateProfile(ProfileRequest request) {

        User user = getCurrentUser();

        Profile profile = profileRepository.findByUser(user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Profile not found. Please create your profile."
                ));

        mapRequestToProfile(request, profile);

        Profile updatedProfile = profileRepository.save(profile);

        return mapToResponse(updatedProfile);
    }

    // Copy request data into entity
    private void mapRequestToProfile(
            ProfileRequest request,
            Profile profile) {

        profile.setPhone(request.getPhone());
        profile.setSkills(request.getSkills());
        profile.setExperience(request.getExperience());
        profile.setEducation(request.getEducation());
        profile.setLinkedin(request.getLinkedin());
        profile.setGithub(request.getGithub());
    }

    // Convert entity into response DTO
    private ProfileResponse mapToResponse(Profile profile) {

        ProfileResponse response = new ProfileResponse();

        response.setProfileId(profile.getProfileId());
        response.setUserId(profile.getUser().getId());
        response.setName(profile.getUser().getName());
        response.setEmail(profile.getUser().getEmail());
        response.setPhone(profile.getPhone());
        response.setSkills(profile.getSkills());
        response.setExperience(profile.getExperience());
        response.setEducation(profile.getEducation());
        response.setLinkedin(profile.getLinkedin());
        response.setGithub(profile.getGithub());

        return response;
    }
}
