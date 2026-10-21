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
            jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS mock_usages (" +
                    "id BIGSERIAL PRIMARY KEY, " +
                    "user_id BIGINT NOT NULL REFERENCES users(id), " +
                    "interview_session_id BIGINT UNIQUE REFERENCES interview_sessions(id), " +
                    "status VARCHAR(32) NOT NULL, " +
                    "created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, " +
                    "expires_at TIMESTAMP WITHOUT TIME ZONE" +
                    ")");
            jdbcTemplate.execute("CREATE INDEX IF NOT EXISTS idx_mock_usages_user_created ON mock_usages(user_id, created_at)");
            jdbcTemplate.execute("CREATE INDEX IF NOT EXISTS idx_mock_usages_status ON mock_usages(status)");
            jdbcTemplate.execute("INSERT INTO mock_usages (user_id, interview_session_id, status, created_at) " +
                    "SELECT user_id, id, 'COMMITTED', created_at FROM interview_sessions " +
                    "WHERE id NOT IN (SELECT interview_session_id FROM mock_usages WHERE interview_session_id IS NOT NULL)");
            jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS user_ai_configurations (" +
                    "id BIGSERIAL PRIMARY KEY, " +
                    "user_id BIGINT NOT NULL UNIQUE REFERENCES users(id), " +
                    "encrypted_api_key TEXT, " +
                    "key_configured BOOLEAN NOT NULL DEFAULT FALSE, " +
                    "key_validated BOOLEAN NOT NULL DEFAULT FALSE, " +
                    "created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, " +
                    "updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL" +
                    ")");
            jdbcTemplate.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_user_ai_config_user ON user_ai_configurations(user_id)");
            jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS password_reset_challenges (" +
                    "id BIGSERIAL PRIMARY KEY, " +
                    "user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, " +
                    "otp_hash VARCHAR(255) NOT NULL, " +
                    "purpose VARCHAR(64) NOT NULL DEFAULT 'PASSWORD_RESET', " +
                    "created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, " +
                    "expires_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, " +
                    "failed_attempts INT NOT NULL DEFAULT 0, " +
                    "otp_consumed BOOLEAN NOT NULL DEFAULT FALSE, " +
                    "invalidated BOOLEAN NOT NULL DEFAULT FALSE, " +
                    "reset_token_hash VARCHAR(255), " +
                    "reset_token_expires_at TIMESTAMP WITHOUT TIME ZONE, " +
                    "reset_token_consumed BOOLEAN NOT NULL DEFAULT FALSE, " +
                    "verified_at TIMESTAMP WITHOUT TIME ZONE" +
                    ")");
            jdbcTemplate.execute("CREATE INDEX IF NOT EXISTS idx_pwd_reset_user_id ON password_reset_challenges(user_id)");
            jdbcTemplate.execute("CREATE INDEX IF NOT EXISTS idx_pwd_reset_token_hash ON password_reset_challenges(reset_token_hash)");
            jdbcTemplate.execute("ALTER TABLE password_reset_challenges DROP CONSTRAINT IF EXISTS fkcngvupoklwcm62qbt94mvwnut");
            jdbcTemplate.execute("ALTER TABLE password_reset_challenges ADD CONSTRAINT fkcngvupoklwcm62qbt94mvwnut FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE");
        } catch (Exception e) {
            log.warn("Schema adjustment notice: {}", e.getMessage());
        }
    }
}
