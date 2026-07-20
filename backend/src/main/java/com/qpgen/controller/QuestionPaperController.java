package com.qpgen.controller;

import com.qpgen.dto.ApiResponse;
import com.qpgen.dto.GeneratePaperRequest;
import com.qpgen.dto.QuestionPaperResponse;
import com.qpgen.service.QuestionPaperService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/papers")
public class QuestionPaperController {

    @Autowired
    private QuestionPaperService paperService;

    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<QuestionPaperResponse>> generate(
            @Valid @RequestBody GeneratePaperRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        QuestionPaperResponse response = paperService.generateAndSave(request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(response, "Paper generated successfully"));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<QuestionPaperResponse>>> getHistory(
            @AuthenticationPrincipal UserDetails userDetails) {

        List<QuestionPaperResponse> history = paperService.getUserHistory(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(history, "History fetched successfully"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<QuestionPaperResponse>> getPaper(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        QuestionPaperResponse paper = paperService.getPaperById(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(paper, "Paper fetched successfully"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePaper(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        paperService.deletePaper(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(null, "Paper deleted successfully"));
    }
}
