
package com.careertrack.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.careertrack.dto.request.NotificationPreferenceRequest;
import com.careertrack.dto.response.NotificationPreferenceResponse;
import com.careertrack.entity.NotificationPreference;
import com.careertrack.entity.User;
import com.careertrack.repository.NotificationPreferenceRepository;
import com.careertrack.repository.UserRepository;

@Service
@Transactional
public class NotificationPreferenceService {

    private final NotificationPreferenceRepository preferenceRepository;
    private final UserRepository userRepository;

    public NotificationPreferenceService(
            NotificationPreferenceRepository preferenceRepository,
            UserRepository userRepository) {

        this.preferenceRepository = preferenceRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    @Transactional(readOnly = true)
    public NotificationPreferenceResponse getPreferences() {

        User user = getCurrentUser();

        NotificationPreference preference =
                preferenceRepository.findByUser(user)
                        .orElse(null);

        if (preference == null) {
            return new NotificationPreferenceResponse(
                    true, true, true, true
            );
        }

        return mapToResponse(preference);
    }

    public NotificationPreferenceResponse savePreferences(
            NotificationPreferenceRequest request) {

        User user = getCurrentUser();

        NotificationPreference preference =
                preferenceRepository.findByUser(user)
                        .orElseGet(() -> {
                            NotificationPreference newPreference =
                                    new NotificationPreference();
                            newPreference.setUser(user);
                            return newPreference;
                        });

        preference.setEnabled(request.isEnabled());
        preference.setOverdue(request.isOverdue());
        preference.setToday(request.isToday());
        preference.setUpcoming(request.isUpcoming());

        NotificationPreference saved =
                preferenceRepository.save(preference);

        return mapToResponse(saved);
    }

    private NotificationPreferenceResponse mapToResponse(
            NotificationPreference preference) {

        return new NotificationPreferenceResponse(
                preference.isEnabled(),
                preference.isOverdue(),
                preference.isToday(),
                preference.isUpcoming()
        );
    }
}
