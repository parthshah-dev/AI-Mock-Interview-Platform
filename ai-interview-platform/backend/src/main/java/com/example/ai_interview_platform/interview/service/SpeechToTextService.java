package com.example.ai_interview_platform.interview.service;

import org.springframework.web.multipart.MultipartFile;

public interface SpeechToTextService {

    default String transcribe(MultipartFile audioFile) {
        return transcribe(audioFile, null);
    }

    String transcribe(MultipartFile audioFile, Long userId);
}
