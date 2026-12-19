
package com.careertrack.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.JobApplication;
import com.careertrack.entity.User;

@Repository
public interface ApplicationRepository
        extends JpaRepository<JobApplication, Long> {

    List<JobApplication> findByUser(User user);

    Optional<JobApplication> findByApplicationIdAndUser(
            Long applicationId, User user);

    List<JobApplication> findByUserAndStatus(
            User user, ApplicationStatus status);

    long countByUser(User user);

    long countByUserAndStatus(
            User user, ApplicationStatus status);
}
