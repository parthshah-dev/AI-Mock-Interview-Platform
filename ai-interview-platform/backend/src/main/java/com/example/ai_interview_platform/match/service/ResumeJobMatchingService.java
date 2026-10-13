package com.example.ai_interview_platform.match.service;

import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.repository.UserRepository;
import com.example.ai_interview_platform.resume.entity.Resume;
import com.example.ai_interview_platform.resume.repository.ResumeRepository;
import com.example.ai_interview_platform.job.entity.JobDescription;
import com.example.ai_interview_platform.job.repository.JobDescriptionRepository;
import com.example.ai_interview_platform.match.dto.*;
import com.example.ai_interview_platform.match.entity.*;
import com.example.ai_interview_platform.match.repository.MatchReportRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ResumeJobMatchingService {

    private final MatchingAIService aiService;
    private final MatchScoreService scoreService;
    private final MatchReportRepository matchRepository;
    private final ResumeRepository resumeRepository;
    private final JobDescriptionRepository jobRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Transactional
    public MatchReportResponse createMatch(CreateMatchRequest request, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = resumeRepository.findByIdAndUserId(request.getResumeId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found or unauthorized"));

        JobDescription jd = jobRepository.findByIdAndUserId(request.getJobDescriptionId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Job description not found or unauthorized"));

        log.info("Resume-JD matching started for user {} with resume {} and job {}", userId, resume.getId(), jd.getId());

        MatchingAIResponse aiResponse = aiService.generateMatchReport(resume, jd, userId);
        ScoreBreakdown breakdown = scoreService.calculateScore(aiResponse, jd);
        double overallScore = scoreService.calculateOverallScore(breakdown);

        MatchReport report = new MatchReport();
        report.setUser(user);
        report.setResume(resume);
        report.setJobDescription(jd);
        report.setOverallScore(overallScore);
        report.setScoreBreakdown(breakdown);

        if (aiResponse.getMatchingSkills() != null) {
            for (MatchingSkillDto dto : aiResponse.getMatchingSkills()) {
                if (dto.isMatched()) {
                    report.getMatchingSkills().add(new MatchingSkill(dto.getSkill(), dto.getCategory(), dto.getEvidence()));
                }
            }
        }

        if (aiResponse.getMissingSkills() != null) {
            for (MissingSkillDto dto : aiResponse.getMissingSkills()) {
                report.getMissingSkills().add(new MissingSkill(dto.getSkill(), dto.getCategory(), dto.getReason()));
            }
        }

        if (aiResponse.getStrongAreas() != null) report.getStrongAreas().addAll(aiResponse.getStrongAreas());
        if (aiResponse.getWeakAreas() != null) report.getWeakAreas().addAll(aiResponse.getWeakAreas());
        if (aiResponse.getRecommendedPreparationTopics() != null) report.getRecommendedPreparationTopics().addAll(aiResponse.getRecommendedPreparationTopics());

        report = matchRepository.save(report);
        
        log.info("Resume-JD matching completed successfully for user {}, match report ID: {}", userId, report.getId());

        MatchReportResponse response = modelMapper.map(report, MatchReportResponse.class);
        response.setJobTitle(jd.getJobTitle());
        return response;
    }

    @Transactional(readOnly = true)
    public List<MatchReportSummaryResponse> getAllMatchesForUser(Long userId) {
        return matchRepository.findAllByUserId(userId).stream()
                .map(report -> {
                    MatchReportSummaryResponse summary = modelMapper.map(report, MatchReportSummaryResponse.class);
                    summary.setJobTitle(report.getJobDescription().getJobTitle());
                    return summary;
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MatchReportResponse getMatchById(Long id, Long userId) {
        MatchReport report = matchRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Match report not found or unauthorized"));
        
        MatchReportResponse response = modelMapper.map(report, MatchReportResponse.class);
        response.setJobTitle(report.getJobDescription().getJobTitle());
        return response;
    }
}
