-- CareerTrack MySQL 8+ schema aligned with JPA entities (ddl-auto=validate)

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'ROLE_USER',
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    UNIQUE KEY uk_users_email (email)
);

CREATE TABLE IF NOT EXISTS profiles (
    profile_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    phone VARCHAR(15),
    skills TEXT,
    experience TEXT,
    education TEXT,
    linkedin VARCHAR(255),
    github VARCHAR(255),
    UNIQUE KEY uk_profiles_user (user_id),
    CONSTRAINT fk_profiles_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
    application_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    company_name VARCHAR(150) NOT NULL,
    job_role VARCHAR(150) NOT NULL,
    location VARCHAR(150),
    salary DECIMAL(12, 2),
    job_link TEXT,
    applied_date DATE NOT NULL,
    follow_up_date DATE,
    follow_up_completed BIT(1) NOT NULL DEFAULT b'0',
    status VARCHAR(50) NOT NULL DEFAULT 'APPLIED',
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_applications_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS interviews (
    interview_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT NOT NULL,
    interview_date DATETIME(6) NOT NULL,
    interview_type VARCHAR(50) NOT NULL,
    notes TEXT,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_interviews_application
        FOREIGN KEY (application_id) REFERENCES applications (application_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS resumes (
    resume_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    uploaded_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_resumes_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notification_preferences (
    preference_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    enabled BIT(1) NOT NULL DEFAULT b'1',
    overdue BIT(1) NOT NULL DEFAULT b'1',
    today BIT(1) NOT NULL DEFAULT b'1',
    upcoming BIT(1) NOT NULL DEFAULT b'1',
    UNIQUE KEY uk_notification_preferences_user (user_id),
    CONSTRAINT fk_notification_preferences_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notification_email_logs (
    log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT NOT NULL,
    notification_type VARCHAR(255) NOT NULL,
    follow_up_date DATE NOT NULL,
    UNIQUE KEY uk_notification_email_log (application_id, notification_type, follow_up_date),
    CONSTRAINT fk_notification_email_logs_application
        FOREIGN KEY (application_id) REFERENCES applications (application_id) ON DELETE CASCADE
);
