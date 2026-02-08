package com.novelos.entity;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class Project {
    private Long id;
    private String title;
    private String status;
    private Long currentWorldVersionId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Transient field for API response
    private String currentPlanContent;

    // Explicit Getters/Setters for compatibility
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

    public Long getCurrentWorldVersionId() {
        return currentWorldVersionId;
    }

    public void setCurrentWorldVersionId(Long currentWorldVersionId) {
        this.currentWorldVersionId = currentWorldVersionId;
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

    public String getCurrentPlanContent() {
        return currentPlanContent;
    }

    public void setCurrentPlanContent(String currentPlanContent) {
        this.currentPlanContent = currentPlanContent;
    }
}
