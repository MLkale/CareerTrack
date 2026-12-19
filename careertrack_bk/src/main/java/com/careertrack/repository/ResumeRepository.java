
package com.careertrack.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.careertrack.entity.Resume;
import com.careertrack.entity.User;

@Repository
public interface ResumeRepository extends JpaRepository<Resume, Long> {

    List<Resume> findByUser(User user);

    Optional<Resume> findByResumeIdAndUser(
            Long resumeId, User user);

    void deleteByResumeIdAndUser(
            Long resumeId, User user);
}
