package com.novelos.controller;

import com.novelos.entity.Project;
import com.novelos.entity.WorldSetting;
import com.novelos.service.ProjectService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "*")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public List<Project> listProjects() {
        return projectService.listProjects();
    }

    @PostMapping
    public Project createProject(@RequestBody Map<String, String> body) {
        return projectService.createProject(body.get("title"));
    }

    @GetMapping("/{id}")
    public Project getProject(@PathVariable Long id) {
        return projectService.getProject(id);
    }

    /**
     * 生成世界观 (同步接口)
     */
    @PostMapping("/{id}/plan/generate-world")
    public WorldSetting generateWorld(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return projectService.generateWorld(id, body.get("idea"));
    }

    /**
     * 生成章节大纲 (同步接口)
     */
    @PostMapping("/{id}/plan/generate-outline")
    public String generateOutline(@PathVariable Long id) {
        return projectService.generateOutline(id);
    }

    /**
     * 确认世界观版本
     */
    @PostMapping("/{id}/plan/confirm")
    public void confirmPlan(@PathVariable Long id, @RequestBody Map<String, Long> body) {
        projectService.confirmPlan(id, body.get("versionId"));
    }

    /**
     * 保存大纲结构 (Volumes & Chapters)
     */
    @PostMapping("/{id}/structure")
    public void saveStructure(@PathVariable Long id, @RequestBody Object body) {
        List<Map<String, Object>> volumes = null;
        if (body instanceof List) {
            volumes = (List<Map<String, Object>>) body;
        } else if (body instanceof Map) {
            volumes = (List<Map<String, Object>>) ((Map<?, ?>) body).get("volumes");
        }

        if (volumes != null) {
            projectService.saveStructure(id, volumes);
        }
    }

    /**
     * 保存世界观设定 (新结构)
     */
    @PostMapping("/{id}/world-settings")
    public void saveWorldSettings(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        try {
            String json = new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(body);
            projectService.saveWorldSetting(id, json);
        } catch (Exception e) {
            throw new RuntimeException("Save world settings failed", e);
        }
    }

    @PostMapping("/{id}/start")
    public void startWriting(@PathVariable Long id) {
        projectService.startWriting(id);
    }
}
