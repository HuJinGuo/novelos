package com.novelos.entity;

public class AiRole {
    private Long id;
    // PLANNER, WRITER, EDITOR
    private String roleType;
    private Long apiSourceId;
    private String systemPrompt;
    private Double temperature;
    private String configJson; // JSON String

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRoleType() {
        return roleType;
    }

    public void setRoleType(String roleType) {
        this.roleType = roleType;
    }

    public Long getApiSourceId() {
        return apiSourceId;
    }

    public void setApiSourceId(Long apiSourceId) {
        this.apiSourceId = apiSourceId;
    }

    public String getSystemPrompt() {
        return systemPrompt;
    }

    public void setSystemPrompt(String systemPrompt) {
        this.systemPrompt = systemPrompt;
    }

    public Double getTemperature() {
        return temperature;
    }

    public void setTemperature(Double temperature) {
        this.temperature = temperature;
    }

    public String getConfigJson() {
        return configJson;
    }

    public void setConfigJson(String configJson) {
        this.configJson = configJson;
    }
}
