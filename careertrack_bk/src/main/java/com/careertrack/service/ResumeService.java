
package com.careertrack.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.careertrack.dto.response.ResumeResponse;
import com.careertrack.entity.Resume;
import com.careertrack.entity.User;
import com.careertrack.repository.ResumeRepository;
import com.careertrack.repository.UserRepository;

@Service
public class ResumeService {

    private static final Logger logger =
            LoggerFactory.getLogger(ResumeService.class);

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;

    @Value("${app.file.upload-dir}")
    private String uploadDirectory;

    public ResumeService(
            ResumeRepository resumeRepository,
            UserRepository userRepository) {

        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
    }

    // Get authenticated user
    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                "anonymousUser".equals(authentication.getPrincipal())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please login to continue"
            );
        }

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    // Upload resume
    @Transactional
    public ResumeResponse uploadResume(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a PDF file"
            );
        }

        String originalFileName = file.getOriginalFilename();

        if (originalFileName == null ||
                !originalFileName.toLowerCase().endsWith(".pdf")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PDF files are allowed"
            );
        }

        if (file.getSize() > 10 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.PAYLOAD_TOO_LARGE,
                    "File size must not exceed 10 MB"
            );
        }

        // Verify PDF signature
        try {
            byte[] signature = new byte[5];

            try (var inputStream = file.getInputStream()) {

                int bytesRead = inputStream.read(signature);

                if (bytesRead != 5 ||
                        !new String(
                                signature,
                                java.nio.charset.StandardCharsets.US_ASCII
                        ).equals("%PDF-")) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Invalid PDF file"
                    );
                }
            }

        } catch (IOException ex) {

            logger.error("Unable to read uploaded PDF", ex);

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unable to read uploaded file"
            );
        }

        User user = getCurrentUser();

        Path uploadPath = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        String storedFileName =
                UUID.randomUUID().toString() + ".pdf";

        Path destination = uploadPath.resolve(storedFileName)
                .normalize();

        if (!destination.startsWith(uploadPath)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid file path"
            );
        }

        try {

            // Create upload directory if it does not exist
            Files.createDirectories(uploadPath);

            // Store PDF file
            file.transferTo(destination);

            // Save resume information in database
            Resume resume = new Resume();

            resume.setUser(user);
            resume.setFileName(originalFileName);
            resume.setFilePath(storedFileName);

            Resume savedResume = resumeRepository.save(resume);

            logger.info(
                    "Resume uploaded successfully. Resume ID: {}, User: {}",
                    savedResume.getResumeId(),
                    user.getEmail()
            );

            return mapToResponse(savedResume);

        } catch (IOException | RuntimeException ex) {

            logger.error(
                    "Resume upload failed for user: {}",
                    user.getEmail(),
                    ex
            );

            // Remove partially uploaded file
            try {
                Files.deleteIfExists(destination);
            } catch (IOException cleanupException) {

                ex.addSuppressed(cleanupException);

                logger.error(
                        "Failed to clean up uploaded resume file",
                        cleanupException
                );
            }

            if (ex instanceof ResponseStatusException responseException) {
                throw responseException;
            }

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Resume upload failed",
                    ex
            );
        }
    }

    // Get all resumes of logged-in user
    @Transactional(readOnly = true)
    public List<ResumeResponse> getAllResumes() {

        User user = getCurrentUser();

        return resumeRepository.findByUser(user)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Get resume belonging to logged-in user
    @Transactional(readOnly = true)
    public Resume getResumeById(Long resumeId) {

        User user = getCurrentUser();

        return resumeRepository
                .findByResumeIdAndUser(resumeId, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resume not found"
                ));
    }

    // Delete resume
    @Transactional
    public void deleteResume(Long resumeId) {

        Resume resume = getResumeById(resumeId);

        Path uploadPath = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        Path filePath = uploadPath.resolve(resume.getFilePath())
                .normalize();

        if (!filePath.startsWith(uploadPath)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid file path"
            );
        }

        try {

            Files.deleteIfExists(filePath);

            resumeRepository.delete(resume);

            logger.info(
                    "Resume deleted successfully. Resume ID: {}",
                    resumeId
            );

        } catch (IOException ex) {

            logger.error(
                    "Unable to delete resume file. Resume ID: {}",
                    resumeId,
                    ex
            );

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to delete resume file",
                    ex
            );
        }
    }

    // Convert entity into response DTO
    private ResumeResponse mapToResponse(Resume resume) {

        return new ResumeResponse(
                resume.getResumeId(),
                resume.getFileName(),
                resume.getUploadedAt()
        );
    }
}
