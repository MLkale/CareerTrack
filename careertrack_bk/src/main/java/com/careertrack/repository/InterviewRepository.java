package com.careertrack.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.careertrack.entity.Interview;
import com.careertrack.entity.User;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, Long> {

    List<Interview> findByApplication_User_Id(Long userId);

    Optional<Interview> findByInterviewIdAndApplication_User(
            Long interviewId, User user);
}
