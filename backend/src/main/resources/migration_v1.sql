-- ============================================
-- NovelOS 数据库增量更新 - Phase 1 MVP
-- 目标: 添加大纲结构化存储,保持向后兼容
-- ============================================

-- ============================================
-- 1. 大纲版本表 (新增)
-- ============================================
CREATE TABLE IF NOT EXISTS outline_versions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    world_version_id BIGINT NOT NULL COMMENT '基于哪个世界观(planner_version)生成的大纲',
    overall_arc TEXT COMMENT '整体故事弧线描述',
    climax_info VARCHAR(255) COMMENT '高潮章节信息,如: 第3卷第10章',
    version_number INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id),
    FOREIGN KEY (world_version_id) REFERENCES planner_versions(id),
    INDEX idx_project_version (project_id, version_number)
);

-- ============================================
-- 2. 修改 volumes 表,添加关联到 outline_versions
-- ============================================
ALTER TABLE volumes 
ADD COLUMN outline_version_id BIGINT COMMENT '属于哪个大纲版本',
ADD COLUMN volume_number INT COMMENT '卷号',
ADD COLUMN theme VARCHAR(500) COMMENT '本卷核心主题';

-- 为现有数据添加索引
ALTER TABLE volumes
ADD INDEX idx_outline_volume (outline_version_id, volume_number);

-- ============================================
-- 3. 修改 chapters 表,添加章节号
-- ============================================
ALTER TABLE chapters
ADD COLUMN chapter_number INT COMMENT '章节号';

-- 为现有数据添加索引
ALTER TABLE chapters
ADD INDEX idx_volume_chapter (volume_id, chapter_number);

-- ============================================
-- 4. 章节大纲元数据表 (新增)
-- ============================================
CREATE TABLE IF NOT EXISTS chapter_outlines (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    chapter_id BIGINT NOT NULL,
    location_ids JSON COMMENT '地点ID列表,如: ["loc_1", "loc_2"]',
    character_ids JSON COMMENT '角色ID列表,如: ["char_1", "char_2"]',
    key_events JSON COMMENT '关键事件列表',
    emotional_curve VARCHAR(500) COMMENT '情感曲线描述',
    foreshadowing TEXT COMMENT '伏笔铺设',
    character_development TEXT COMMENT '角色成长描述',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE,
    UNIQUE KEY uk_chapter (chapter_id)
);

-- ============================================
-- 5. 修改 projects 表,添加大纲版本引用
-- ============================================
ALTER TABLE projects
ADD COLUMN current_outline_version_id BIGINT COMMENT '当前使用的大纲版本';

-- ============================================
-- 6. 修改 chapter_versions 表,添加字数统计
-- ============================================
ALTER TABLE chapter_versions
ADD COLUMN word_count INT COMMENT '字数统计';

-- ============================================
-- 说明
-- ============================================
-- 1. 保留了 planner_versions 表,向后兼容
-- 2. outline_versions.world_version_id 引用 planner_versions.id
-- 3. 新增的字段都是可选的,不影响现有数据
-- 4. 使用 IF NOT EXISTS 避免重复创建表
