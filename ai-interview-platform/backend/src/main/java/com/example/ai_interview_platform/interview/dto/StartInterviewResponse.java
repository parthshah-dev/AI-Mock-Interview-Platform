package com.example.ai_interview_platform.interview.dto;
import com.example.ai_interview_platform.interview.enums.Difficulty;
import com.example.ai_interview_platform.interview.enums.InterviewType;
import com.example.ai_interview_platform.interview.enums.SessionStatus;
import lombok.Data;
@Data
public class StartInterviewResponse {
    private Long sessionId;
    private String role;
    private Difficulty difficulty;
    private InterviewType interviewType;
    private Integer questionCount;
    private SessionStatus status;
    private Integer currentTurn;
    private String firstQuestion;
}