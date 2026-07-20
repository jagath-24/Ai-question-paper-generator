package com.qpgen.repository;

import com.qpgen.model.QuestionPaper;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionPaperRepository extends JpaRepository<QuestionPaper, Long> {
    List<QuestionPaper> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<QuestionPaper> findByUserIdAndSubjectOrderByCreatedAtDesc(Long userId, String subject);
    void deleteByIdAndUserId(Long id, Long userId);
}
