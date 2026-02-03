package com.novelos.controller;

import com.novelos.entity.PlannerVersion;
import com.novelos.entity.Project;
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

    // 生成世界观 (新接口)
    @PostMapping("/{id}/plan/generate-world")
    public PlannerVersion generateWorld(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return projectService.generateWorld(id, body.get("idea"));
    }

    // 生成章节大纲 (新接口)
    @PostMapping("/{id}/plan/generate-outline")
    public PlannerVersion generateOutline(@PathVariable Long id) {
        return projectService.generateOutline(id);
    }

    // 向后兼容的接口,默认调用 generateWorld
    @PostMapping("/{id}/plan/generate")
    public PlannerVersion generatePlan(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return projectService.generateWorld(id, body.get("idea"));
    }

    @PostMapping("/{id}/plan/confirm")
    public void confirmPlan(@PathVariable Long id, @RequestBody Map<String, Long> body) {
        projectService.confirmPlan(id, body.get("versionId"));
    }

    @PostMapping("/{id}/structure")
    public void saveStructure(@PathVariable Long id, @RequestBody List<Map<String, Object>> volumes) {
        projectService.saveStructure(id, volumes);
    }

    @PostMapping("/{id}/start")
    public void startWriting(@PathVariable Long id) {
        projectService.startWriting(id);
    }
}
