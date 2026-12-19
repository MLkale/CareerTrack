
package com.careertrack.dto.response;

import java.math.BigDecimal;
import java.util.List;

public class AnalyticsResponse {

    private long totalApplications;
    private long interviewApplications;
    private long offersReceived;
    private long rejectedApplications;

    private double interviewConversionRate;
    private double offerSuccessRate;

    private List<MonthlyTrend> monthlyTrends;
    private List<CompanyStatistic> companyStatistics;

    public long getTotalApplications() {
        return totalApplications;
    }

    public void setTotalApplications(long totalApplications) {
        this.totalApplications = totalApplications;
    }

    public long getInterviewApplications() {
        return interviewApplications;
    }

    public void setInterviewApplications(long interviewApplications) {
        this.interviewApplications = interviewApplications;
    }

    public long getOffersReceived() {
        return offersReceived;
    }

    public void setOffersReceived(long offersReceived) {
        this.offersReceived = offersReceived;
    }

    public long getRejectedApplications() {
        return rejectedApplications;
    }

    public void setRejectedApplications(long rejectedApplications) {
        this.rejectedApplications = rejectedApplications;
    }

    public double getInterviewConversionRate() {
        return interviewConversionRate;
    }

    public void setInterviewConversionRate(double interviewConversionRate) {
        this.interviewConversionRate = interviewConversionRate;
    }

    public double getOfferSuccessRate() {
        return offerSuccessRate;
    }

    public void setOfferSuccessRate(double offerSuccessRate) {
        this.offerSuccessRate = offerSuccessRate;
    }

    public List<MonthlyTrend> getMonthlyTrends() {
        return monthlyTrends;
    }

    public void setMonthlyTrends(List<MonthlyTrend> monthlyTrends) {
        this.monthlyTrends = monthlyTrends;
    }

    public List<CompanyStatistic> getCompanyStatistics() {
        return companyStatistics;
    }

    public void setCompanyStatistics(List<CompanyStatistic> companyStatistics) {
        this.companyStatistics = companyStatistics;
    }

    public static class MonthlyTrend {

        private String month;
        private long applications;

        public MonthlyTrend(String month, long applications) {
            this.month = month;
            this.applications = applications;
        }

        public String getMonth() {
            return month;
        }

        public long getApplications() {
            return applications;
        }
    }

    public static class CompanyStatistic {

        private String companyName;
        private long applications;
        private long interviews;
        private long offers;

        public CompanyStatistic(
                String companyName,
                long applications,
                long interviews,
                long offers) {

            this.companyName = companyName;
            this.applications = applications;
            this.interviews = interviews;
            this.offers = offers;
        }

        public String getCompanyName() {
            return companyName;
        }

        public long getApplications() {
            return applications;
        }

        public long getInterviews() {
            return interviews;
        }

        public long getOffers() {
            return offers;
        }
    }
}
