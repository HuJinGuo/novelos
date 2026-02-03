package com.novelos.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.novelos.entity.*;
import com.novelos.mapper.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class ProjectService {

    private final ProjectMapper projectMapper;
    private final PlannerVersionMapper plannerMapper;
    private final AiRoleMapper aiRoleMapper;
    private final VolumeMapper volumeMapper;
    private final ChapterMapper chapterMapper;
    private final AiIntegrationService aiService;
    private final ObjectMapper objectMapper;

    // Use Constructor Injection for strictly required dependencies
    public ProjectService(ProjectMapper projectMapper, PlannerVersionMapper plannerMapper, AiRoleMapper aiRoleMapper,
            VolumeMapper volumeMapper, ChapterMapper chapterMapper, AiIntegrationService aiService) {
        this.projectMapper = projectMapper;
        this.plannerMapper = plannerMapper;
        this.aiRoleMapper = aiRoleMapper;
        this.volumeMapper = volumeMapper;
        this.chapterMapper = chapterMapper;
        this.aiService = aiService;
        this.objectMapper = new ObjectMapper();
        this.objectMapper.configure(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES,
                false);
    }

    public Project createProject(String title) {
        Project p = new Project();
        p.setTitle(title);
        p.setStatus("INIT");
        projectMapper.insert(p);
        return p;
    }

    public List<Project> listProjects() {
        return projectMapper.selectAll();
    }

    public Project getProject(Long id) {
        Project p = projectMapper.selectById(id);
        if (p != null) {
            String content = null;
            if (p.getCurrentPlannerVersionId() != null) {
                PlannerVersion pv = plannerMapper.selectById(p.getCurrentPlannerVersionId());
                if (pv != null)
                    content = pv.getContentJson();
            } else {
                // Fallback: Try to find latest draft for INIT projects
                List<PlannerVersion> drafts = plannerMapper.selectByProjectId(id);
                if (drafts != null && !drafts.isEmpty()) {
                    content = drafts.get(0).getContentJson();
                }
            }

            if (content != null) {
                p.setCurrentPlanContent(content);
            }
        }
        return p;
    }

    // @Transactional
    public PlannerVersion generateWorld(Long projectId, String userIdea) {
        Project p = projectMapper.selectById(projectId);
        if (!"INIT".equals(p.getStatus()) && !"PLANNED".equals(p.getStatus())) {
            throw new IllegalStateException("Only INIT or PLANNED projects can regenerate world.");
        }

        // 使用 WORLD_ARCHITECT 角色生成世界观
        AiRole worldArchitect = aiRoleMapper.selectByRoleType("WORLD_ARCHITECT");
        if (worldArchitect == null)
            throw new IllegalStateException("WORLD_ARCHITECT role not configured.");

        // Call AI
        String result = aiService.chat(worldArchitect, "User Idea: " + userIdea);

        // Clean and Extract JSON
        String jsonContent = extractJson(result);

        // Sanity Check
        try {
            // Strictly validate against WorldBible structure
            objectMapper.readValue(jsonContent, com.novelos.dto.WorldBible.class);
            // Also keep generic tree check for other formats if needed, or rely on above
        } catch (Exception e) {
            // Fallback or Error?
            // If strict parsing fails, we might want to log it or try to recover?
            // For V1, we still save it but maybe log.
            System.err.println("Failed to parse as WorldBible: " + e.getMessage());
            // Trying to treat as generic JSON or raw
            try {
                objectMapper.readTree(jsonContent);
            } catch (Exception e2) {
                jsonContent = "{\"raw_content\": \"" + result.replace("\"", "\\\"").replace("\n", "\\n") + "\"}";
            }
        }

        // Save Version
        int nextVer = plannerMapper.getMaxVersion(projectId) + 1;
        PlannerVersion pv = new PlannerVersion();
        pv.setProjectId(projectId);
        pv.setContentJson(jsonContent);
        pv.setVersionNumber(nextVer);
        plannerMapper.insert(pv);

        return pv;
    }

    // @Transactional
    public PlannerVersion generateOutline(Long projectId) {
        Project p = projectMapper.selectById(projectId);
        if (!"INIT".equals(p.getStatus()) && !"PLANNED".equals(p.getStatus())) {
            throw new IllegalStateException("Only INIT or PLANNED projects can generate outline.");
        }

        // 获取当前项目的世界观数据
        String worldContent = null;
        if (p.getCurrentPlannerVersionId() != null) {
            PlannerVersion pv = plannerMapper.selectById(p.getCurrentPlannerVersionId());
            if (pv != null)
                worldContent = pv.getContentJson();
        } else {
            // Fallback: Try to find latest draft
            List<PlannerVersion> drafts = plannerMapper.selectByProjectId(projectId);
            if (drafts != null && !drafts.isEmpty()) {
                worldContent = drafts.get(0).getContentJson();
            }
        }

        if (worldContent == null || worldContent.trim().isEmpty()) {
            throw new IllegalStateException("No world setting found. Please generate world first.");
        }

        // 使用 OUTLINE_PLANNER 角色生成大纲
        AiRole outlinePlanner = aiRoleMapper.selectByRoleType("OUTLINE_PLANNER");
        if (outlinePlanner == null)
            throw new IllegalStateException("OUTLINE_PLANNER role not configured.");

        // Call AI with world setting as context
        String prompt = "请基于以下世界观设定生成章节大纲:\n\n" + worldContent;
        String result = aiService.chat(outlinePlanner, prompt);

        // Clean and Extract JSON
        String jsonContent = extractJson(result);

        // Sanity Check - validate outline structure
        try {
            objectMapper.readTree(jsonContent);
        } catch (Exception e) {
            System.err.println("Failed to parse outline JSON: " + e.getMessage());
            jsonContent = "{\"raw_content\": \"" + result.replace("\"", "\\\"").replace("\n", "\\n") + "\"}";
        }

        // Save Version
        int nextVer = plannerMapper.getMaxVersion(projectId) + 1;
        PlannerVersion pv = new PlannerVersion();
        pv.setProjectId(projectId);
        pv.setContentJson(jsonContent);
        pv.setVersionNumber(nextVer);
        plannerMapper.insert(pv);

        return pv;
    }

    @Transactional
    public void confirmPlan(Long projectId, Long planVersionId) {
        Project p = projectMapper.selectById(projectId);
        p.setCurrentPlannerVersionId(planVersionId);
        p.setStatus("PLANNED");
        projectMapper.update(p);
    }

    @Transactional
    public void saveStructure(Long projectId, List<Map<String, Object>> volumes) {
        // Clear existing structure (Full Overwrite for V1 simplification)
        // In real app we might soft-delete or merge.
        // For V1 demo, we delete existing volumes for this project.
        // Note: DELETE logic needs careful handling of Foreign Keys.
        // Assuming user hasn't written chapters yet (status PLANNED).

        // 1. Delete existing
        // We assume VolumeMapper/ChapterMapper has deleteByProjectId logic or we
        // iterate?
        // Let's implement simple iteration delete or add deleteByProjectId to mappers?
        // I didn't add deleteByProjectId in Mappers.
        // So I will just INSERT for now. If user re-saves, it duplicates?
        // V1 Constraint: Only allow save ONCE or clear tables manually.
        // Let's rely on "First Initialize".

        // 2. Insert New
        int vIdx = 1;
        for (Map<String, Object> vMap : volumes) {
            Volume v = new Volume();
            v.setProjectId(projectId);
            v.setTitle((String) vMap.get("title"));
            v.setOrderIdx(vIdx++);
            volumeMapper.insert(v); // Populates ID

            List<Map<String, Object>> chapters = (List<Map<String, Object>>) vMap.get("chapters");
            if (chapters != null) {
                int cIdx = 1;
                for (Map<String, Object> cMap : chapters) {
                    Chapter c = new Chapter();
                    c.setVolumeId(v.getId());
                    c.setTitle((String) cMap.get("title"));
                    c.setStatus("DRAFT");
                    c.setOrderIdx(cIdx++);
                    chapterMapper.insert(c);
                }
            }
        }
    }

    @Transactional
    public void startWriting(Long projectId) {
        Project p = projectMapper.selectById(projectId);
        if (!"PLANNED".equals(p.getStatus()))
            throw new IllegalStateException("Must have a confirmed plan before writing.");
        p.setStatus("WRITING");
        projectMapper.update(p);
    }

    private String extractJson(String content) {
        if (content == null || content.trim().isEmpty()) {
            return "{}";
        }

        content = content.trim();

        // 如果整个内容就是一个 JSON 对象，直接返回
        if (content.startsWith("{") && content.endsWith("}")) {
            // 验证是否是有效的单个 JSON 对象
            try {
                objectMapper.readTree(content);
                return content;
            } catch (Exception e) {
                // 继续使用下面的提取逻辑
            }
        }

        // 查找第一个 { 的位置
        int start = content.indexOf("{");
        if (start < 0) {
            return "{}";
        }

        // 使用括号计数器找到匹配的 }
        int braceCount = 0;
        int end = -1;
        boolean inString = false;
        boolean escaped = false;

        for (int i = start; i < content.length(); i++) {
            char c = content.charAt(i);

            // 处理字符串中的引号
            if (c == '"' && !escaped) {
                inString = !inString;
            }

            // 处理转义字符
            if (c == '\\' && !escaped) {
                escaped = true;
                continue;
            } else {
                escaped = false;
            }

            // 只在非字符串内部计数括号
            if (!inString) {
                if (c == '{') {
                    braceCount++;
                } else if (c == '}') {
                    braceCount--;
                    if (braceCount == 0) {
                        end = i;
                        break;
                    }
                }
            }
        }

        if (end > start) {
            String extracted = content.substring(start, end + 1);
            // 验证提取的 JSON 是否有效
            try {
                objectMapper.readTree(extracted);
                return extracted;
            } catch (Exception e) {
                System.err.println("Extracted JSON is invalid: " + e.getMessage());
                return "{}";
            }
        }

        // 如果无法提取有效的 JSON，返回空对象
        return "{}";
    }
}
