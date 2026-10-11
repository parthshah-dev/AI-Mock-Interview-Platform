package com.example.ai_interview_platform.interview.service;

import org.springframework.web.multipart.MultipartFile;

public interface SpeechToTextService {
    String transcribe(MultipartFile audioFile);
}
