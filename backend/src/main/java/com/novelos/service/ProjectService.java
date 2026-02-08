package com.novelos.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.novelos.constant.AiRoleEnum;
import com.novelos.entity.*;
import com.novelos.mapper.*;
import com.novelos.util.SnowflakeIdGenerator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
public class ProjectService {

    private final ProjectMapper projectMapper;
    private final WorldSettingMapper worldSettingMapper;
    private final AiRoleMapper aiRoleMapper;
    private final VolumeMapper volumeMapper;
    private final ChapterMapper chapterMapper;
    private final AiIntegrationService aiService;
    private final ObjectMapper objectMapper;
    private final SnowflakeIdGenerator idGenerator;

    public ProjectService(ProjectMapper projectMapper,
            WorldSettingMapper worldSettingMapper, AiRoleMapper aiRoleMapper,
            VolumeMapper volumeMapper, ChapterMapper chapterMapper, AiIntegrationService aiService) {
        this.projectMapper = projectMapper;
        this.worldSettingMapper = worldSettingMapper;
        this.aiRoleMapper = aiRoleMapper;
        this.volumeMapper = volumeMapper;
        this.chapterMapper = chapterMapper;
        this.aiService = aiService;
        this.idGenerator = SnowflakeIdGenerator.getInstance();
        this.objectMapper = new ObjectMapper();
        this.objectMapper.configure(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES,
                false);
    }

    public Project createProject(String title) {
        Project p = new Project();
        p.setId(idGenerator.nextId());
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
            // 优先加载新结构的世界观数据
            if (p.getCurrentWorldVersionId() != null) {
                WorldSetting ws = worldSettingMapper.selectById(p.getCurrentWorldVersionId());
                if (ws != null) {
                    content = convertWorldSettingToJson(ws);
                }
            } else {
                // 加载最新的世界观版本
                List<WorldSetting> settings = worldSettingMapper.selectByProjectId(id);
                if (settings != null && !settings.isEmpty()) {
                    content = convertWorldSettingToJson(settings.get(0));
                }
            }

            if (content != null) {
                p.setCurrentPlanContent(content);
            }
        }
        return p;
    }

    private String convertWorldSettingToJson(WorldSetting ws) {
        try {
            Map<String, Object> root = new HashMap<>();

            Map<String, Object> core = new HashMap<>();
            core.put("title", ws.getTitle());
            if (ws.getThemeTags() != null)
                core.put("theme_tags", objectMapper.readTree(ws.getThemeTags()));
            core.put("one_sentence_pitch", ws.getOneSentencePitch());
            if (ws.getWorldTruth() != null)
                core.put("world_truth", objectMapper.readTree(ws.getWorldTruth()));
            if (ws.getPowerSystem() != null)
                core.put("power_system", objectMapper.readTree(ws.getPowerSystem()));
            root.put("core", core);

            if (ws.getAtmosphere() != null)
                root.put("atmosphere", objectMapper.readTree(ws.getAtmosphere()));

            if (ws.getGeography() != null)
                root.put("geography", objectMapper.readTree(ws.getGeography()));
            if (ws.getForces() != null)
                root.put("forces", objectMapper.readTree(ws.getForces()));
            if (ws.getKeyObjects() != null)
                root.put("key_objects", objectMapper.readTree(ws.getKeyObjects()));
            if (ws.getCharacters() != null)
                root.put("characters", objectMapper.readTree(ws.getCharacters()));
            if (ws.getPlotEngine() != null)
                root.put("plot_engine", objectMapper.readTree(ws.getPlotEngine()));

            root.put("consistency_analysis", ws.getConsistencyAnalysis());

            return objectMapper.writeValueAsString(root);
        } catch (Exception e) {
            return "{}";
        }
    }

    @Transactional
    public WorldSetting generateWorld(Long projectId, String userIdea) {
        AiRole architect = getWorldArchitect();
        String result = aiService.chat(architect, "User Idea: " + userIdea);
        return saveWorldSetting(projectId, result);
    }

    @Transactional
    public String generateOutline(Long projectId) {
        String worldContext = getWorldContext(projectId);
        AiRole planner = getOutlinePlanner();
        // 基于以下世界观生成大纲 ：worldContext
        String prompt = "World Bible Input:\n\n" + worldContext;
        String result = aiService.chat(planner, prompt);

        String jsonContent = extractJson(result);
        processOutlineResult(projectId, jsonContent);
        return jsonContent;
    }

    private void processOutlineResult(Long projectId, String jsonContent) {
        try {
            JsonNode root = objectMapper.readTree(jsonContent);

            // 1. 处理 expansion_pack 并更新世界观
            JsonNode expansion = root.get("expansion_pack");
            if (expansion != null && !expansion.isMissingNode()) {
                updateWorldWithExpansion(projectId, expansion);
            }

            // 2. 处理 outline_data 并存入卷/章节
            JsonNode outlineData = root.get("outline_data");
            if (outlineData != null && !outlineData.isMissingNode()) {
                // 将单个 volume 包装成 list
                List<Map<String, Object>> volumesData = new java.util.ArrayList<>();
                Map<String, Object> volume = objectMapper.convertValue(outlineData, Map.class);
                volumesData.add(volume);
                saveStructure(projectId, volumesData);
            }
        } catch (Exception e) {
            System.err.println("Error processing outline result: " + e.getMessage());
        }
    }

    private void updateWorldWithExpansion(Long projectId, JsonNode expansion) {
        Project p = projectMapper.selectById(projectId);
        if (p == null)
            return;

        WorldSetting current = null;
        if (p.getCurrentWorldVersionId() != null) {
            current = worldSettingMapper.selectById(p.getCurrentWorldVersionId());
        } else {
            List<WorldSetting> settings = worldSettingMapper.selectByProjectId(projectId);
            if (settings != null && !settings.isEmpty()) {
                current = settings.get(0);
            }
        }

        if (current == null)
            return;

        // 创建新版本
        WorldSetting next = new WorldSetting();
        next.setId(idGenerator.nextId());
        next.setProjectId(projectId);
        next.setVersionNumber(current.getVersionNumber() + 1);
        next.setTitle(current.getTitle());
        next.setThemeTags(current.getThemeTags());
        next.setOneSentencePitch(current.getOneSentencePitch());
        next.setWorldTruth(current.getWorldTruth());
        next.setPowerSystem(current.getPowerSystem());
        next.setAtmosphere(current.getAtmosphere());
        next.setPlotEngine(current.getPlotEngine());
        next.setConsistencyAnalysis(current.getConsistencyAnalysis());
        next.setIsConfirmed(false);

        // 合并 expansion 数据
        next.setCharacters(mergeJsonArray(current.getCharacters(), expansion.get("new_characters")));
        next.setGeography(mergeJsonArray(current.getGeography(), expansion.get("new_geography")));
        next.setForces(mergeJsonArray(current.getForces(), expansion.get("new_organizations")));
        next.setKeyObjects(mergeJsonArray(current.getKeyObjects(), expansion.get("new_key_items")));

        worldSettingMapper.insert(next);

        // 自动切换到新版本
        p.setCurrentWorldVersionId(next.getId());
        projectMapper.update(p);
    }

    private String mergeJsonArray(String existingJson, JsonNode newItems) {
        if (newItems == null || newItems.isMissingNode() || !newItems.isArray() || newItems.size() == 0) {
            return existingJson;
        }
        try {
            ArrayNode arrayNode = (ArrayNode) objectMapper.readTree(existingJson != null ? existingJson : "[]");
            for (JsonNode item : newItems) {
                arrayNode.add(item);
            }
            return arrayNode.toString();
        } catch (Exception e) {
            return existingJson;
        }
    }

    public AiRole getWorldArchitect() {
        AiRole worldArchitect = aiRoleMapper.selectByRoleType(AiRoleEnum.WORLD_ARCHITECT);
        if (worldArchitect == null)
            throw new IllegalStateException("WORLD_ARCHITECT role not configured.");
        return worldArchitect;
    }

    @Transactional
    public WorldSetting saveWorldSetting(Long projectId, String rawAiResult) {
        String jsonContent = extractJson(rawAiResult);
        JsonNode root;
        try {
            root = objectMapper.readTree(jsonContent);
        } catch (Exception e) {
            System.err.println("JSON Parse Error: " + e.getMessage());
            return null;
        }

        WorldSetting ws = new WorldSetting();
        ws.setId(idGenerator.nextId());
        ws.setProjectId(projectId);

        Integer maxVer = worldSettingMapper.getMaxVersion(projectId);
        ws.setVersionNumber((maxVer == null ? 0 : maxVer) + 1);

        JsonNode core = root.get("core");
        if (core != null) {
            ws.setTitle(core.path("title").asText());
            ws.setThemeTags(core.path("theme_tags").toString());
            ws.setOneSentencePitch(core.path("one_sentence_pitch").asText());
            ws.setWorldTruth(core.path("world_truth").toString());
            ws.setPowerSystem(core.path("power_system").toString());
        }

        ws.setAtmosphere(root.path("atmosphere").toString());
        ws.setGeography(root.path("geography").toString());
        ws.setForces(root.path("forces").toString());
        ws.setKeyObjects(root.path("key_objects").toString());
        ws.setCharacters(root.path("characters").toString());
        ws.setPlotEngine(root.path("plot_engine").toString());

        ws.setConsistencyAnalysis(root.path("consistency_analysis").asText());
        ws.setIsConfirmed(false);

        worldSettingMapper.insert(ws);
        return ws;
    }

    public AiRole getOutlinePlanner() {
        AiRole outlinePlanner = aiRoleMapper.selectByRoleType(AiRoleEnum.OUTLINE_PLANNER);
        if (outlinePlanner == null)
            throw new IllegalStateException("OUTLINE_PLANNER role not configured.");
        return outlinePlanner;
    }

    public String getWorldContext(Long projectId) {
        Project p = projectMapper.selectById(projectId);
        if (p.getCurrentWorldVersionId() != null) {
            WorldSetting ws = worldSettingMapper.selectById(p.getCurrentWorldVersionId());
            if (ws != null)
                return convertWorldSettingToJson(ws);
        }

        List<WorldSetting> settings = worldSettingMapper.selectByProjectId(projectId);
        if (settings != null && !settings.isEmpty()) {
            return convertWorldSettingToJson(settings.get(0));
        }

        throw new IllegalStateException("No world setting found. Please generate world first.");
    }

    @Transactional
    public void confirmPlan(Long projectId, Long worldSettingId) {
        Project p = projectMapper.selectById(projectId);
        p.setCurrentWorldVersionId(worldSettingId);
        p.setStatus("PLANNED");
        projectMapper.update(p);
        worldSettingMapper.updateConfirmed(worldSettingId, true);
    }

    @Transactional
    public void saveStructure(Long projectId, List<Map<String, Object>> volumes) {
        // 重写：保存到结构化的卷和章节表
        // 1. 删除现有卷和章节
        List<Volume> existingVolumes = volumeMapper.selectByProjectId(projectId);
        if (existingVolumes != null) {
            for (Volume ev : existingVolumes) {
                chapterMapper.deleteByVolumeId(ev.getId());
            }
            volumeMapper.deleteByProjectId(projectId);
        }

        int vIdx = 1;
        for (Map<String, Object> vMap : volumes) {
            Volume v = new Volume();
            v.setId(idGenerator.nextId());
            v.setProjectId(projectId);
            v.setTitle((String) vMap.get("title"));
            v.setOrderIdx(vIdx++);
            volumeMapper.insert(v);

            List<Map<String, Object>> chaptersDatas = (List<Map<String, Object>>) vMap.get("chapters");
            if (chaptersDatas != null) {
                int cIdx = 1;
                for (Map<String, Object> cMap : chaptersDatas) {
                    Chapter c = new Chapter();
                    c.setId(idGenerator.nextId());
                    c.setVolumeId(v.getId());
                    c.setTitle((String) cMap.get("title"));
                    c.setSummary((String) cMap.get("summary"));
                    c.setStatus("DRAFT");
                    c.setOrderIdx(cIdx++);

                    // 映射 V2 大纲字段
                    if (cMap.get("events") != null) {
                        c.setEvents(serializeJson(cMap.get("events")));
                    } else if (cMap.get("key_events") != null) {
                        c.setEvents(serializeJson(cMap.get("key_events")));
                    }

                    if (cMap.get("character_ids") != null) {
                        c.setCharacterIds(serializeJson(cMap.get("character_ids")));
                    }
                    if (cMap.get("location_ids") != null) {
                        c.setLocationIds(serializeJson(cMap.get("location_ids")));
                    }
                    if (cMap.get("emotional_curve") != null) {
                        c.setEmotionalCurve(serializeJson(cMap.get("emotional_curve")));
                    }
                    if (cMap.get("foreshadowing") != null) {
                        c.setForeshadowing((String) cMap.get("foreshadowing"));
                    }

                    chapterMapper.insert(c);
                }
            }
        }
    }

    private String serializeJson(Object obj) {
        if (obj == null)
            return null;
        if (obj instanceof String)
            return (String) obj;
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return null;
        }
    }

    private String extractJson(String content) {
        if (content == null)
            return "{}";
        int start = content.indexOf("{");
        int end = content.lastIndexOf("}");
        return (start >= 0 && end > start) ? content.substring(start, end + 1) : "{}";
    }

    @Transactional
    public void startWriting(Long projectId) {
        Project p = projectMapper.selectById(projectId);
        p.setStatus("WRITING");
        projectMapper.update(p);
    }

    // AI 相关流式支持
    // public AiIntegrationService getAiService() {
    // return aiService;
    // }
}
