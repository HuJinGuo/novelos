package com.novelos.entity;

import java.time.LocalDateTime;

/**
 * 章节大纲元数据实体
 * 存储章节的大纲信息(关键事件、伏笔、角色成长等)
 */
public class ChapterOutline {
    private Long id;
    private Long chapterId;
    private String locationIds; // JSON 字符串: ["loc_1", "loc_2"]
    private String characterIds; // JSON 字符串: ["char_1", "char_2"]
    private String keyEvents; // JSON 字符串: ["事件1", "事件2", "事件3"]
    private String emotionalCurve; // 情感曲线描述
    private String foreshadowing; // 伏笔铺设
    private String characterDevelopment; // 角色成长描述
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getChapterId() {
        return chapterId;
    }

    public void setChapterId(Long chapterId) {
        this.chapterId = chapterId;
    }

    public String getLocationIds() {
        return locationIds;
    }

    public void setLocationIds(String locationIds) {
        this.locationIds = locationIds;
    }

    public String getCharacterIds() {
        return characterIds;
    }

    public void setCharacterIds(String characterIds) {
        this.characterIds = characterIds;
    }

    public String getKeyEvents() {
        return keyEvents;
    }

    public void setKeyEvents(String keyEvents) {
        this.keyEvents = keyEvents;
    }

    public String getEmotionalCurve() {
        return emotionalCurve;
    }

    public void setEmotionalCurve(String emotionalCurve) {
        this.emotionalCurve = emotionalCurve;
    }

    public String getForeshadowing() {
        return foreshadowing;
    }

    public void setForeshadowing(String foreshadowing) {
        this.foreshadowing = foreshadowing;
    }

    public String getCharacterDevelopment() {
        return characterDevelopment;
    }

    public void setCharacterDevelopment(String characterDevelopment) {
        this.characterDevelopment = characterDevelopment;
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
}
