package com.example.ai_interview_platform.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DatabaseSchemaInitializer implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) {
        try {
            jdbcTemplate.execute("ALTER TABLE interview_sessions ALTER COLUMN job_description_id DROP NOT NULL");
            jdbcTemplate.execute("ALTER TABLE interview_sessions ALTER COLUMN match_report_id DROP NOT NULL");
            jdbcTemplate.execute("ALTER TABLE interview_sessions DROP CONSTRAINT IF EXISTS interview_sessions_interview_type_check");
            jdbcTemplate.execute("ALTER TABLE interview_sessions ADD CONSTRAINT interview_sessions_interview_type_check CHECK (interview_type IN ('TECHNICAL', 'BEHAVIORAL', 'MIXED', 'PROJECT_DEFENSE'))");
        } catch (Exception e) {
            log.warn("Schema adjustment notice: {}", e.getMessage());
        }
    }
}
