
package com.careertrack.service;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.careertrack.dto.response.AnalyticsResponse;
import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.JobApplication;
import com.careertrack.entity.User;
import com.careertrack.repository.ApplicationRepository;
import com.careertrack.repository.UserRepository;

@Service
public class AnalyticsService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    public AnalyticsService(
            ApplicationRepository applicationRepository,
            UserRepository userRepository) {

        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
    }

    public AnalyticsResponse getAnalytics() {

        String email = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        List<JobApplication> applications =
                applicationRepository.findByUser(user);

        long total = applications.size();

        long interviews = applications.stream()
                .filter(app ->
                        app.getStatus() == ApplicationStatus.INTERVIEW_SCHEDULED
                        || app.getStatus() == ApplicationStatus.INTERVIEW_CLEARED)
                .count();

        long offers = applications.stream()
                .filter(app ->
                        app.getStatus() == ApplicationStatus.OFFER_RECEIVED
                        || app.getStatus() == ApplicationStatus.JOINED)
                .count();

        long rejected = applications.stream()
                .filter(app ->
                        app.getStatus() == ApplicationStatus.REJECTED)
                .count();

        double interviewRate = total == 0
                ? 0
                : (interviews * 100.0) / total;

        double offerRate = total == 0
                ? 0
                : (offers * 100.0) / total;

        AnalyticsResponse response = new AnalyticsResponse();

        response.setTotalApplications(total);
        response.setInterviewApplications(interviews);
        response.setOffersReceived(offers);
        response.setRejectedApplications(rejected);
        response.setInterviewConversionRate(
                Math.round(interviewRate * 100.0) / 100.0);
        response.setOfferSuccessRate(
                Math.round(offerRate * 100.0) / 100.0);

        response.setMonthlyTrends(getMonthlyTrends(applications));
        response.setCompanyStatistics(getCompanyStatistics(applications));

        return response;
    }

    private List<AnalyticsResponse.MonthlyTrend> getMonthlyTrends(
            List<JobApplication> applications) {

        Map<YearMonth, Long> monthlyCounts = new TreeMap<>();

        YearMonth currentMonth = YearMonth.now();

        // Display the last six months, including the current month.
        for (int i = 5; i >= 0; i--) {
            monthlyCounts.put(currentMonth.minusMonths(i), 0L);
        }

        for (JobApplication application : applications) {

            LocalDateTime createdAt = application.getCreatedAt();

            if (createdAt == null) {
                continue;
            }

            YearMonth month = YearMonth.from(createdAt);

            if (monthlyCounts.containsKey(month)) {
                monthlyCounts.put(
                        month,
                        monthlyCounts.get(month) + 1
                );
            }
        }

        List<AnalyticsResponse.MonthlyTrend> trends =
                new ArrayList<>();

        DateTimeFormatter formatter =
                DateTimeFormatter.ofPattern("MMM yyyy");

        monthlyCounts.forEach((month, count) ->
                trends.add(
                        new AnalyticsResponse.MonthlyTrend(
                                month.format(formatter),
                                count
                        )
                )
        );

        return trends;
    }

    private List<AnalyticsResponse.CompanyStatistic> getCompanyStatistics(
            List<JobApplication> applications) {

        Map<String, long[]> companyCounts = new LinkedHashMap<>();

        for (JobApplication application : applications) {

            String company = application.getCompanyName();

            if (company == null || company.isBlank()) {
                company = "Unknown";
            }

            long[] counts = companyCounts.computeIfAbsent(
                    company,
                    key -> new long[3]
            );

            counts[0]++;

            ApplicationStatus status = application.getStatus();

            if (status == ApplicationStatus.INTERVIEW_SCHEDULED
                    || status == ApplicationStatus.INTERVIEW_CLEARED) {
                counts[1]++;
            }

            if (status == ApplicationStatus.OFFER_RECEIVED
                    || status == ApplicationStatus.JOINED) {
                counts[2]++;
            }
        }

        List<AnalyticsResponse.CompanyStatistic> statistics =
                new ArrayList<>();

        companyCounts.forEach((company, counts) ->
                statistics.add(
                        new AnalyticsResponse.CompanyStatistic(
                                company,
                                counts[0],
                                counts[1],
                                counts[2]
                        )
                )
        );

        return statistics;
    }
}
