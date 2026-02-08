package com.novelos.service;

import com.novelos.constant.AiRoleEnum;
import com.novelos.entity.*;
import com.novelos.mapper.*;
import com.novelos.util.SnowflakeIdGenerator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChapterService {

    private final ChapterMapper chapterMapper;
    private final ChapterVersionMapper chapterVersionMapper;
    private final ProjectMapper projectMapper;
    private final AiRoleMapper aiRoleMapper;
    private final AiIntegrationService aiService;
    private final ContextAssembler contextAssembler;
    private final SnowflakeIdGenerator idGenerator;

    public ChapterService(ChapterMapper chapterMapper, ChapterVersionMapper chapterVersionMapper,
            ProjectMapper projectMapper, AiRoleMapper aiRoleMapper,
            AiIntegrationService aiService, ContextAssembler contextAssembler) {
        this.chapterMapper = chapterMapper;
        this.chapterVersionMapper = chapterVersionMapper;
        this.projectMapper = projectMapper;
        this.aiRoleMapper = aiRoleMapper;
        this.aiService = aiService;
        this.contextAssembler = contextAssembler;
        this.idGenerator = SnowflakeIdGenerator.getInstance();
    }

    @Transactional
    public Chapter createChapter(Long volumeId, String title, Integer orderIdx) {
        Chapter c = new Chapter();
        c.setId(idGenerator.nextId());
        c.setVolumeId(volumeId);
        c.setTitle(title);
        c.setStatus("DRAFT");
        c.setOrderIdx(orderIdx);
        chapterMapper.insert(c);
        return c;
    }

    @Transactional
    public ChapterVersion generateContent(Long chapterId) {
        Chapter chapter = chapterMapper.selectById(chapterId);
        if (chapter == null)
            throw new IllegalArgumentException("Chapter not found: " + chapterId);

        if ("APPROVED".equals(chapter.getStatus())) {
            throw new IllegalStateException("Cannot regenerate APPROVED content.");
        }

        AiRole writerRole = aiRoleMapper.selectByRoleType(AiRoleEnum.WRITER);
        if (writerRole == null)
            throw new IllegalStateException("WRITER role not configured.");

        // 尝试获取关联的项目上下文 (向上查询: Chapter -> Volume -> Project)
        // 这里简化逻辑, 假定 ContextAssembler 内部能处理
        // 注意: 之前版本这里有查询缺失, 目前我们假定 Controller 传递或通过 Mapper 查询
        // 为了稳定, 这里先提取纯标题和摘要
        String fullPrompt = "Write Chapter: " + chapter.getTitle() + "\nSummary: " + chapter.getSummary();

        String content = aiService.chat(writerRole, fullPrompt);

        // 保存版本
        int nextVer = chapterVersionMapper.getMaxVersion(chapterId) + 1;
        ChapterVersion cv = new ChapterVersion();
        cv.setId(idGenerator.nextId());
        cv.setChapterId(chapterId);
        cv.setContent(content);
        cv.setSummary("Generated content for " + chapter.getTitle());
        cv.setVersionNumber(nextVer);
        chapterVersionMapper.insert(cv);

        // 更新章节
        chapter.setCurrentVersionId(cv.getId());
        chapter.setStatus("REVIEWING");
        chapterMapper.update(chapter);

        return cv;
    }

    @Transactional
    public void approveChapter(Long chapterId) {
        Chapter c = chapterMapper.selectById(chapterId);
        if (c != null) {
            c.setStatus("APPROVED");
            chapterMapper.update(c);
        }
    }

    @Transactional
    public void rejectChapter(Long chapterId) {
        Chapter c = chapterMapper.selectById(chapterId);
        if (c != null) {
            c.setStatus("REJECTED");
            chapterMapper.update(c);
        }
    }
}
