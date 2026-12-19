
package com.careertrack.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.careertrack.dto.request.InterviewRequest;
import com.careertrack.dto.response.InterviewResponse;
import com.careertrack.entity.Interview;
import com.careertrack.entity.JobApplication;
import com.careertrack.entity.User;
import com.careertrack.repository.ApplicationRepository;
import com.careertrack.repository.InterviewRepository;
import com.careertrack.repository.UserRepository;

@Service
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    public InterviewService(
            InterviewRepository interviewRepository,
            ApplicationRepository applicationRepository,
            UserRepository userRepository) {
        this.interviewRepository = interviewRepository;
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));
    }

    private JobApplication getUserApplication(Long applicationId, User user) {
        return applicationRepository
                .findByApplicationIdAndUser(applicationId, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job application not found"));
    }

    @Transactional
    public InterviewResponse createInterview(InterviewRequest request) {

        User user = getCurrentUser();

        JobApplication application =
                getUserApplication(request.getApplicationId(), user);

        Interview interview = new Interview();
        interview.setApplication(application);
        interview.setInterviewDate(request.getInterviewDate());
        interview.setInterviewType(request.getInterviewType());
        interview.setNotes(request.getNotes());

        Interview savedInterview = interviewRepository.save(interview);

        return mapToResponse(savedInterview);
    }

    @Transactional(readOnly = true)
    public List<InterviewResponse> getAllInterviews() {

        User user = getCurrentUser();

        return interviewRepository
                .findByApplication_User_Id(user.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public InterviewResponse getInterviewById(Long interviewId) {

        User user = getCurrentUser();

        Interview interview = interviewRepository
                .findByInterviewIdAndApplication_User(interviewId, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Interview not found"));

        return mapToResponse(interview);
    }

    @Transactional
    public InterviewResponse updateInterview(
            Long interviewId, InterviewRequest request) {

        User user = getCurrentUser();

        Interview interview = interviewRepository
                .findByInterviewIdAndApplication_User(interviewId, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Interview not found"));

        JobApplication application =
                getUserApplication(request.getApplicationId(), user);

        interview.setApplication(application);
        interview.setInterviewDate(request.getInterviewDate());
        interview.setInterviewType(request.getInterviewType());
        interview.setNotes(request.getNotes());

        Interview updatedInterview = interviewRepository.save(interview);

        return mapToResponse(updatedInterview);
    }

    @Transactional
    public void deleteInterview(Long interviewId) {

        User user = getCurrentUser();

        Interview interview = interviewRepository
                .findByInterviewIdAndApplication_User(interviewId, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Interview not found"));

        interviewRepository.delete(interview);
    }

    private InterviewResponse mapToResponse(Interview interview) {

        InterviewResponse response = new InterviewResponse();

        response.setInterviewId(interview.getInterviewId());
        response.setApplicationId(
                interview.getApplication().getApplicationId());
        response.setCompanyName(
                interview.getApplication().getCompanyName());
        response.setJobRole(
                interview.getApplication().getJobRole());
        response.setInterviewDate(interview.getInterviewDate());
        response.setInterviewType(interview.getInterviewType());
        response.setNotes(interview.getNotes());
        response.setCreatedAt(interview.getCreatedAt());

        return response;
    }
}
