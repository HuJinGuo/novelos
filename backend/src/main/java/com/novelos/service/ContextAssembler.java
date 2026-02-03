package com.novelos.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.novelos.entity.Chapter;
import com.novelos.entity.ChapterVersion;
import com.novelos.entity.PlannerVersion;
import com.novelos.entity.Project;
import com.novelos.mapper.ChapterMapper;
import com.novelos.mapper.ChapterVersionMapper;
import com.novelos.mapper.PlannerVersionMapper;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ContextAssembler {

    private final PlannerVersionMapper plannerMapper;
    private final ChapterMapper chapterMapper;
    private final ChapterVersionMapper chapterVersionMapper;
    private final ObjectMapper objectMapper;

    public ContextAssembler(PlannerVersionMapper plannerMapper, ChapterMapper chapterMapper,
            ChapterVersionMapper chapterVersionMapper) {
        this.plannerMapper = plannerMapper;
        this.chapterMapper = chapterMapper;
        this.chapterVersionMapper = chapterVersionMapper;
        this.objectMapper = new ObjectMapper();
    }

    public String assembleContextForChapter(Project project, Chapter chapter) {
        StringBuilder sb = new StringBuilder();

        // 1. Planner Constraints (World Setting & Outline)
        PlannerVersion plan = plannerMapper.selectById(project.getCurrentPlannerVersionId());
        if (plan != null) {
            sb.append("== 世界观与大纲 ==\n");
            try {
                // Formatting JSON pretty for LLM to read easily
                JsonNode root = objectMapper.readTree(plan.getContentJson());
                sb.append(root.toPrettyString()).append("\n\n");
            } catch (Exception e) {
                sb.append(plan.getContentJson()).append("\n\n");
            }
        }

        // 2. Previous Chapters Summary (Memory)
        // We find all chapters in the same volume (or all volumes) that come before
        // this one and are APPROVED.
        // For simplicity V1: fetch all APPROVED chapters in the project.
        List<com.novelos.entity.Volume> volumes =
                // We would need VolumeMapper here but let's assume valid strict order traversal
                // Actually, let's just use strict logic: All approved chapters.
                // But we need to know the order.
                // Simplification: We only allow linear generation.
                null;

        // Constructing memory from approved chapters
        // Valid query: Select versions of approved chapters.
        // TODO: This requires a complex join or multiple selects.
        // For V1, we will just assume we pass the needed memory or fetch simple
        // previous chapter summary.

        sb.append("== 前情提要 (Long Term Memory) ==\n");
        // Mock logic for V1 safety:
        sb.append("暂无前情提要。\n\n");

        // 3. Current Task
        sb.append("== 当前任务 ==\n");
        sb.append("章节标题: ").append(chapter.getTitle()).append("\n");

        return sb.toString();
    }
}
