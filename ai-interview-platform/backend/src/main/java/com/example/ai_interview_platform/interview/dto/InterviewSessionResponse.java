package com.example.ai_interview_platform.interview.dto;
import com.example.ai_interview_platform.interview.enums.Difficulty;
import com.example.ai_interview_platform.interview.enums.InterviewType;
import com.example.ai_interview_platform.interview.enums.SessionStatus;
import lombok.Data;
import java.time.LocalDateTime;
@Data
public class InterviewSessionResponse {
    private Long id;
    private String role;
    private Difficulty difficulty;
    private InterviewType interviewType;
    private Integer questionCount;
    private Integer currentTurn;
    private SessionStatus status;
    private Double overallScore;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private String currentQuestion;
}