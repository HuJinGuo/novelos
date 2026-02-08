package com.novelos.entity;

import lombok.Data;

@Data
public class Chapter {
    private Long id;
    private Long volumeId;
    private String title;
    private String status;
    private Long currentVersionId;
    private Integer orderIdx;

    private String summary;
    private String events;
    private String characterIds;
    private String locationIds;
    private String emotionalCurve;
    private String foreshadowing;
    private Integer wordCount;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getVolumeId() {
        return volumeId;
    }

    public void setVolumeId(Long volumeId) {
        this.volumeId = volumeId;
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

    public Long getCurrentVersionId() {
        return currentVersionId;
    }

    public void setCurrentVersionId(Long currentVersionId) {
        this.currentVersionId = currentVersionId;
    }

    public Integer getOrderIdx() {
        return orderIdx;
    }

    public void setOrderIdx(Integer orderIdx) {
        this.orderIdx = orderIdx;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getEvents() {
        return events;
    }

    public void setEvents(String events) {
        this.events = events;
    }

    public String getCharacterIds() {
        return characterIds;
    }

    public void setCharacterIds(String characterIds) {
        this.characterIds = characterIds;
    }

    public String getLocationIds() {
        return locationIds;
    }

    public void setLocationIds(String locationIds) {
        this.locationIds = locationIds;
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

    public Integer getWordCount() {
        return wordCount;
    }

    public void setWordCount(Integer wordCount) {
        this.wordCount = wordCount;
    }
}
