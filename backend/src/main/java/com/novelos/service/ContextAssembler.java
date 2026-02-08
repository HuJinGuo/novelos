package com.novelos.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.novelos.entity.*;
import com.novelos.mapper.*;
import org.springframework.stereotype.Service;

@Service
public class ContextAssembler {

    private final WorldSettingMapper worldSettingMapper;
    private final ChapterOutlineMapper chapterOutlineMapper;
    private final ObjectMapper objectMapper;

    public ContextAssembler(WorldSettingMapper worldSettingMapper, ChapterOutlineMapper chapterOutlineMapper) {
        this.worldSettingMapper = worldSettingMapper;
        this.chapterOutlineMapper = chapterOutlineMapper;
        this.objectMapper = new ObjectMapper();
    }

    public String assembleContextForChapter(Project project, Chapter chapter) {
        StringBuilder sb = new StringBuilder();

        // 加载世界观数据
        Long worldId = project.getCurrentWorldVersionId();
        if (worldId != null) {
            WorldSetting ws = worldSettingMapper.selectById(worldId);
            if (ws != null) {
                sb.append("== 世界观设定 ==\n");
                sb.append("标题: ").append(ws.getTitle()).append("\n");
                sb.append("题材标签: ").append(ws.getThemeTags()).append("\n");
                sb.append("一句话梗概: ").append(ws.getOneSentencePitch()).append("\n\n");

                sb.append("世界真相与规则:\n").append(ws.getWorldTruth()).append("\n\n");
                sb.append("力量体系:\n").append(ws.getPowerSystem()).append("\n\n");
                sb.append("地理环境:\n").append(ws.getGeography()).append("\n\n");
                sb.append("组织势力:\n").append(ws.getForces()).append("\n\n");
                sb.append("角色设定:\n").append(ws.getCharacters()).append("\n\n");

            }
        }

        sb.append("== 当前任务 ==\n");
        sb.append("章节标题: ").append(chapter.getTitle()).append("\n");

        // 加载章节大纲
        ChapterOutline outline = chapterOutlineMapper.selectByChapterId(chapter.getId());
        if (outline != null) {
            sb.append("本章关键事件: ").append(outline.getKeyEvents()).append("\n");
            sb.append("情感曲线: ").append(outline.getEmotionalCurve()).append("\n");
            sb.append("伏笔: ").append(outline.getForeshadowing()).append("\n");
        }

        return sb.toString();
    }
}
