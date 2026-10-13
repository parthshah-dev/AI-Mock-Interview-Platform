package com.example.ai_interview_platform.exception;
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) { super(message); }
}