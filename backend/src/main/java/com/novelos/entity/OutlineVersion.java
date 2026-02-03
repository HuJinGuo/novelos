package com.novelos.entity;

import java.time.LocalDateTime;

/**
 * 大纲版本实体
 * 存储项目的章节大纲结构信息
 */
public class OutlineVersion {
    private Long id;
    private Long projectId;
    private Long worldVersionId; // 基于哪个世界观生成的大纲
    private String overallArc; // 整体故事弧线描述
    private String climaxInfo; // 高潮章节信息
    private Integer versionNumber;
    private LocalDateTime createdAt;

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getProjectId() {
        return projectId;
    }

    public void setProjectId(Long projectId) {
        this.projectId = projectId;
    }

    public Long getWorldVersionId() {
        return worldVersionId;
    }

    public void setWorldVersionId(Long worldVersionId) {
        this.worldVersionId = worldVersionId;
    }

    public String getOverallArc() {
        return overallArc;
    }

    public void setOverallArc(String overallArc) {
        this.overallArc = overallArc;
    }

    public String getClimaxInfo() {
        return climaxInfo;
    }

    public void setClimaxInfo(String climaxInfo) {
        this.climaxInfo = climaxInfo;
    }

    public Integer getVersionNumber() {
        return versionNumber;
    }

    public void setVersionNumber(Integer versionNumber) {
        this.versionNumber = versionNumber;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
