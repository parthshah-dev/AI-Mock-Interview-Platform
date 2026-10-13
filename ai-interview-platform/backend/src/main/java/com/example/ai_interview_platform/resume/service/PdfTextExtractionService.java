package com.example.ai_interview_platform.resume.service;

import com.example.ai_interview_platform.exception.BadRequestException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;

@Service
public class PdfTextExtractionService {

    public String extractText(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("File is empty or missing");
        }

        if (!"application/pdf".equals(file.getContentType()) && 
            (file.getOriginalFilename() == null || !file.getOriginalFilename().toLowerCase().endsWith(".pdf"))) {
            throw new BadRequestException("Uploaded file is not a valid PDF");
        }

        try (InputStream is = file.getInputStream();
             PDDocument document = Loader.loadPDF(is.readAllBytes())) {
            
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);

            if (text == null || text.trim().isEmpty()) {
                throw new BadRequestException("Unable to extract readable text from the uploaded PDF. Ensure the PDF is not an image-only scan.");
            }

            return cleanText(text);

        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new BadRequestException("Failed to parse PDF file: " + e.getMessage());
        }
    }

    private String cleanText(String rawText) {
        // Remove excessive empty lines and spaces, preserve single newlines
        return rawText.replaceAll("(?m)^[ \t]*\r?\n", "\n")
                      .replaceAll("[ \t]+", " ")
                      .replaceAll("\u0000", "")
                      .trim();
    }
}
