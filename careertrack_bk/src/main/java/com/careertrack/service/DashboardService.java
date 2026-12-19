
package com.careertrack.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.careertrack.dto.response.DashboardResponse;
import com.careertrack.dto.response.InterviewResponse;
import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.Interview;
import com.careertrack.entity.User;
import com.careertrack.repository.ApplicationRepository;
import com.careertrack.repository.InterviewRepository;
import com.careertrack.repository.UserRepository;

@Service
public class DashboardService {

    private final ApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final UserRepository userRepository;

    public DashboardService(
            ApplicationRepository applicationRepository,
            InterviewRepository interviewRepository,
            UserRepository userRepository) {
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {

        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {

        User user = getCurrentUser();

        DashboardResponse response = new DashboardResponse();

        response.setTotalApplications(
                applicationRepository.countByUser(user));

        response.setApplied(count(user, ApplicationStatus.APPLIED));
        response.setAssessment(count(user, ApplicationStatus.ASSESSMENT));
        response.setInterviewScheduled(
                count(user, ApplicationStatus.INTERVIEW_SCHEDULED));
        response.setInterviewCleared(
                count(user, ApplicationStatus.INTERVIEW_CLEARED));
        response.setOfferReceived(
                count(user, ApplicationStatus.OFFER_RECEIVED));
        response.setRejected(count(user, ApplicationStatus.REJECTED));
        response.setJoined(count(user, ApplicationStatus.JOINED));

        List<InterviewResponse> upcomingInterviews =
                interviewRepository
                    .findByApplication_User_Id(user.getId())
                    .stream()
                    .filter(interview ->
                        interview.getInterviewDate()
                            .isAfter(LocalDateTime.now()))
                    .sorted((a, b) ->
                        a.getInterviewDate().compareTo(b.getInterviewDate()))
                    .limit(5)
                    .map(this::mapInterview)
                    .toList();

        response.setUpcomingInterviews(upcomingInterviews);

        return response;
    }

    private long count(User user, ApplicationStatus status) {
        return applicationRepository.countByUserAndStatus(user, status);
    }

    private InterviewResponse mapInterview(Interview interview) {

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
