
package com.careertrack.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.careertrack.dto.request.ApplicationRequest;
import com.careertrack.dto.response.ApplicationResponse;
import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.JobApplication;
import com.careertrack.entity.User;
import com.careertrack.repository.ApplicationRepository;
import com.careertrack.repository.UserRepository;

@Service
@Transactional
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    public ApplicationService(
            ApplicationRepository applicationRepository,
            UserRepository userRepository) {

        this.applicationRepository = applicationRepository;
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

    // Add new application
    public ApplicationResponse createApplication(
            ApplicationRequest request) {

        User user = getCurrentUser();

        JobApplication application = new JobApplication();

        application.setUser(user);

        mapRequestToEntity(request, application);

        JobApplication savedApplication =
                applicationRepository.save(application);

        return mapToResponse(savedApplication);
    }

    // Get all applications of current user
    @Transactional(readOnly = true)
    public List<ApplicationResponse> getAllApplications() {

        User user = getCurrentUser();

        return applicationRepository.findByUser(user)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Get application by ID
    @Transactional(readOnly = true)
    public ApplicationResponse getApplicationById(Long id) {

        User user = getCurrentUser();

        JobApplication application = applicationRepository
                .findByApplicationIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Application not found"
                ));

        return mapToResponse(application);
    }

    // Update application
    public ApplicationResponse updateApplication(
            Long id,
            ApplicationRequest request) {

        User user = getCurrentUser();

        JobApplication application = applicationRepository
                .findByApplicationIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Application not found"
                ));

        mapRequestToEntity(request, application);

        JobApplication updatedApplication =
                applicationRepository.save(application);

        return mapToResponse(updatedApplication);
    }

    // Delete application
    public void deleteApplication(Long id) {

        User user = getCurrentUser();

        JobApplication application = applicationRepository
                .findByApplicationIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Application not found"
                ));

        applicationRepository.delete(application);
    }

    // Filter applications by status
    @Transactional(readOnly = true)
    public List<ApplicationResponse> getApplicationsByStatus(
            ApplicationStatus status) {

        User user = getCurrentUser();

        return applicationRepository.findByUserAndStatus(user, status)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Map request data to entity
    private void mapRequestToEntity(
            ApplicationRequest request,
            JobApplication application) {

        application.setCompanyName(request.getCompanyName().trim());
        application.setJobRole(request.getJobRole().trim());
        application.setLocation(request.getLocation());
        application.setSalary(request.getSalary());
        application.setJobLink(request.getJobLink());
        application.setAppliedDate(request.getAppliedDate());
        application.setFollowUpDate(request.getFollowUpDate());

        if (request.getStatus() != null) {
            application.setStatus(request.getStatus());
        }
    }

    // Map entity to response
    private ApplicationResponse mapToResponse(
            JobApplication application) {

        ApplicationResponse response = new ApplicationResponse();

        response.setApplicationId(application.getApplicationId());
        response.setCompanyName(application.getCompanyName());
        response.setJobRole(application.getJobRole());
        response.setLocation(application.getLocation());
        response.setSalary(application.getSalary());
        response.setJobLink(application.getJobLink());
        response.setAppliedDate(application.getAppliedDate());
        response.setFollowUpDate(application.getFollowUpDate());
        response.setStatus(application.getStatus());
        response.setCreatedAt(application.getCreatedAt());
        response.setUpdatedAt(application.getUpdatedAt());
        response.setFollowUpCompleted(application.isFollowUpCompleted());

        return response;
    }
    
 // Mark follow-up as completed or pending
    public ApplicationResponse updateFollowUpCompletion(
            Long id,
            boolean completed) {

        User user = getCurrentUser();

        JobApplication application = applicationRepository
                .findByApplicationIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Application not found"
                ));

        application.setFollowUpCompleted(completed);

        JobApplication updatedApplication =
                applicationRepository.save(application);

        return mapToResponse(updatedApplication);
    }
}
