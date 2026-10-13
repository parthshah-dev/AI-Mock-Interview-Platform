package com.example.ai_interview_platform.interview.service;

import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.interview.dto.AudioAnswerResponse;
import com.example.ai_interview_platform.interview.dto.TurnSubmitRequest;
import com.example.ai_interview_platform.interview.dto.TurnSubmitResponse;
import com.example.ai_interview_platform.interview.entity.InterviewSession;
import com.example.ai_interview_platform.interview.entity.InterviewTurn;
import com.example.ai_interview_platform.interview.enums.SessionStatus;
import com.example.ai_interview_platform.interview.repository.InterviewSessionRepository;
import com.example.ai_interview_platform.interview.repository.InterviewTurnRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@Service
@RequiredArgsConstructor
public class VoiceInterviewService {

    private final InterviewSessionRepository sessionRepository;
    private final InterviewTurnRepository turnRepository;
    private final SpeechToTextService speechToTextService;
    private final AdaptiveInterviewService adaptiveInterviewService;

    @Value("${interview.audio.max-file-size:26214400}")
    private long maxFileSize;

    public AudioAnswerResponse submitAudioAnswer(Long sessionId, MultipartFile audioFile, Integer turnNumber, Long userId) {
        validateAudioFile(audioFile);

        InterviewSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found or unauthorized"));

        if (session.getStatus() != SessionStatus.IN_PROGRESS) {
            throw new BadRequestException("Interview is not in progress. Current status: " + session.getStatus());
        }

        if (session.getCurrentTurn() > session.getQuestionCount()) {
            throw new BadRequestException("Interview already reached the maximum question count.");
        }

        if (turnNumber != null && !turnNumber.equals(session.getCurrentTurn())) {
            throw new BadRequestException("Turn number mismatch. The current turn is " + session.getCurrentTurn() + ".");
        }

        InterviewTurn currentTurn = turnRepository.findBySessionIdAndTurnNumber(sessionId, session.getCurrentTurn())
                .orElseThrow(() -> new ResourceNotFoundException("Current turn not found. Session state is invalid."));

        if (currentTurn.getAnswerText() != null) {
            throw new BadRequestException("This turn has already been answered.");
        }

        String transcript = speechToTextService.transcribe(audioFile, userId);

        if (transcript == null || transcript.trim().isEmpty()) {
            throw new BadRequestException("No audible speech detected in the audio recording. Please speak clearly and try again.");
        }

        TurnSubmitRequest submitRequest = new TurnSubmitRequest();
        submitRequest.setAnswerText(transcript.trim());

        TurnSubmitResponse submitResponse = adaptiveInterviewService.submitTurn(sessionId, submitRequest, userId);

        return AudioAnswerResponse.builder()
                .transcript(transcript.trim())
                .turnNumber(submitResponse.getTurnNumber())
                .nextQuestion(submitResponse.getNextQuestion())
                .isLastQuestion(submitResponse.isLastQuestion())
                .build();
    }

    private void validateAudioFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Audio file is required and cannot be empty.");
        }

        if (file.getSize() > maxFileSize) {
            throw new BadRequestException("Audio file size exceeds the allowed limit of " + (maxFileSize / (1024 * 1024)) + "MB.");
        }

        if (!isSupportedAudioFormat(file)) {
            throw new BadRequestException("Unsupported audio format. Supported formats include WebM, WAV, MP3, OGG, M4A, and AAC.");
        }
    }

    private boolean isSupportedAudioFormat(MultipartFile file) {
        String contentType = file.getContentType();
        if (contentType != null) {
            String cleanType = contentType.split(";")[0].trim().toLowerCase();
            if (cleanType.startsWith("audio/webm") ||
                cleanType.startsWith("audio/wav") ||
                cleanType.startsWith("audio/x-wav") ||
                cleanType.startsWith("audio/wave") ||
                cleanType.startsWith("audio/mpeg") ||
                cleanType.startsWith("audio/mp3") ||
                cleanType.startsWith("audio/ogg") ||
                cleanType.startsWith("audio/mp4") ||
                cleanType.startsWith("audio/m4a") ||
                cleanType.startsWith("audio/x-m4a") ||
                cleanType.startsWith("audio/aac")) {
                return true;
            }
        }

        String filename = file.getOriginalFilename();
        if (filename != null) {
            String lower = filename.toLowerCase();
            if (lower.endsWith(".webm") || lower.endsWith(".wav") || lower.endsWith(".mp3") ||
                lower.endsWith(".ogg") || lower.endsWith(".m4a") || lower.endsWith(".mp4") ||
                lower.endsWith(".aac")) {
                return true;
            }
        }

        try {
            byte[] bytes = file.getBytes();
            if (bytes.length >= 4) {
                if ((bytes[0] & 0xFF) == 0x1A && (bytes[1] & 0xFF) == 0x45 && (bytes[2] & 0xFF) == 0xDF && (bytes[3] & 0xFF) == 0xA3) {
                    return true;
                }
                if (bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F') {
                    return true;
                }
                if (bytes[0] == 'O' && bytes[1] == 'g' && bytes[2] == 'g' && bytes[3] == 'S') {
                    return true;
                }
                if (bytes[0] == 'I' && bytes[1] == 'D' && bytes[2] == '3') {
                    return true;
                }
                if ((bytes[0] & 0xFF) == 0xFF && ((bytes[1] & 0xE0) == 0xE0)) {
                    return true;
                }
            }
        } catch (Exception ignored) {
        }

        return false;
    }
}
