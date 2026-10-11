package com.example.ai_interview_platform.interview.event;

import com.example.ai_interview_platform.interview.service.AnswerEvaluationService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
public class AnswerEvaluationListener {

    private final AnswerEvaluationService evaluationService;

    @Async("taskExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onAnswerSubmitted(AnswerSubmittedEvent event) {
        evaluationService.evaluateTurnAsync(event.getTurnId());
    }
}
