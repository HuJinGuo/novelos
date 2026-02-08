package com.novelos.entity;

import java.time.LocalDateTime;

public class WorldSetting {
    private Long id;
    private Long projectId;
    private Integer versionNumber;

    private String title;
    private String themeTags;
    private String oneSentencePitch;
    private String worldTruth;
    private String powerSystem;
    private String atmosphere;

    private String geography;
    private String forces;
    private String keyObjects;
    private String characters;
    private String plotEngine;

    private String consistencyAnalysis;
    private Boolean isConfirmed;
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

    public Integer getVersionNumber() {
        return versionNumber;
    }

    public void setVersionNumber(Integer versionNumber) {
        this.versionNumber = versionNumber;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getThemeTags() {
        return themeTags;
    }

    public void setThemeTags(String themeTags) {
        this.themeTags = themeTags;
    }

    public String getOneSentencePitch() {
        return oneSentencePitch;
    }

    public void setOneSentencePitch(String oneSentencePitch) {
        this.oneSentencePitch = oneSentencePitch;
    }

    public String getWorldTruth() {
        return worldTruth;
    }

    public void setWorldTruth(String worldTruth) {
        this.worldTruth = worldTruth;
    }

    public String getPowerSystem() {
        return powerSystem;
    }

    public void setPowerSystem(String powerSystem) {
        this.powerSystem = powerSystem;
    }

    public String getAtmosphere() {
        return atmosphere;
    }

    public void setAtmosphere(String atmosphere) {
        this.atmosphere = atmosphere;
    }

    public String getGeography() {
        return geography;
    }

    public void setGeography(String geography) {
        this.geography = geography;
    }

    public String getForces() {
        return forces;
    }

    public void setForces(String forces) {
        this.forces = forces;
    }

    public String getKeyObjects() {
        return keyObjects;
    }

    public void setKeyObjects(String keyObjects) {
        this.keyObjects = keyObjects;
    }

    public String getCharacters() {
        return characters;
    }

    public void setCharacters(String characters) {
        this.characters = characters;
    }

    public String getPlotEngine() {
        return plotEngine;
    }

    public void setPlotEngine(String plotEngine) {
        this.plotEngine = plotEngine;
    }

    public String getConsistencyAnalysis() {
        return consistencyAnalysis;
    }

    public void setConsistencyAnalysis(String consistencyAnalysis) {
        this.consistencyAnalysis = consistencyAnalysis;
    }

    public Boolean getIsConfirmed() {
        return isConfirmed;
    }

    public void setIsConfirmed(Boolean isConfirmed) {
        this.isConfirmed = isConfirmed;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
