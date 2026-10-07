package com.example.ai_interview_platform.match.service;

import com.example.ai_interview_platform.match.dto.MatchingAIResponse;
import com.example.ai_interview_platform.match.dto.MatchingSkillDto;
import com.example.ai_interview_platform.match.entity.ScoreBreakdown;
import com.example.ai_interview_platform.job.entity.JobDescription;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MatchScoreService {

    @Value("${app.match.weight.required-skills:0.50}")
    private double reqSkillsWeight;

    @Value("${app.match.weight.technical-topics:0.20}")
    private double techTopicsWeight;

    @Value("${app.match.weight.experience:0.15}")
    private double experienceWeight;

    @Value("${app.match.weight.preferred-skills:0.10}")
    private double prefSkillsWeight;

    @Value("${app.match.weight.education:0.05}")
    private double educationWeight;

    public ScoreBreakdown calculateScore(MatchingAIResponse aiResponse, JobDescription jd) {
        ScoreBreakdown breakdown = new ScoreBreakdown();
        
        long totalReq = jd.getRequiredSkills().size();
        long matchedReq = countMatched(aiResponse.getMatchingSkills(), "REQUIRED");
        breakdown.setRequiredSkills(totalReq == 0 ? 100.0 : ((double) matchedReq / totalReq) * 100.0);

        long totalPref = jd.getPreferredSkills().size();
        long matchedPref = countMatched(aiResponse.getMatchingSkills(), "PREFERRED");
        breakdown.setPreferredSkills(totalPref == 0 ? 100.0 : ((double) matchedPref / totalPref) * 100.0);
        
        // Simplified deterministic scoring for other areas assuming baseline for this module version
        breakdown.setTechnicalTopics(80.0); // Placeholder semantic match
        breakdown.setExperience(aiResponse.getMissingSkills().isEmpty() ? 100.0 : 70.0);
        breakdown.setEducation(100.0); // Assume met unless AI flags it

        return breakdown;
    }
    
    public double calculateOverallScore(ScoreBreakdown breakdown) {
        double total = (breakdown.getRequiredSkills() * reqSkillsWeight) +
                       (breakdown.getTechnicalTopics() * techTopicsWeight) +
                       (breakdown.getExperience() * experienceWeight) +
                       (breakdown.getPreferredSkills() * prefSkillsWeight) +
                       (breakdown.getEducation() * educationWeight);
        return Math.round(total * 10.0) / 10.0; // Round to 1 decimal place
    }

    private long countMatched(List<MatchingSkillDto> skills, String category) {
        if (skills == null) return 0;
        return skills.stream()
                .filter(s -> s.isMatched() && category.equalsIgnoreCase(s.getCategory()))
                .count();
    }
}
