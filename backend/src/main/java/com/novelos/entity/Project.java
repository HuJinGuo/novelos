package com.novelos.entity;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class Project {
    private Long id;
    private String title;
    // INIT, PLANNED, WRITING, EDITING, FINAL_REVIEW, DONE
    private String status;
    private Long currentPlannerVersionId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Long getCurrentPlannerVersionId() {
        return currentPlannerVersionId;
    }

    public void setCurrentPlannerVersionId(Long currentPlannerVersionId) {
        this.currentPlannerVersionId = currentPlannerVersionId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    // Transient field for API response
    private String currentPlanContent;

    public String getCurrentPlanContent() {
        return currentPlanContent;
    }

    public void setCurrentPlanContent(String currentPlanContent) {
        this.currentPlanContent = currentPlanContent;
    }
}
