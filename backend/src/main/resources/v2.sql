-- NovelOS Database Schema V2
-- 使用雪花算法 ID，拆分世界观与大纲存储

-- 清理旧表
DROP TABLE IF EXISTS chapter_versions;
DROP TABLE IF EXISTS chapters;
DROP TABLE IF EXISTS volumes;
DROP TABLE IF EXISTS world_settings;
DROP TABLE IF EXISTS planner_versions;
DROP TABLE IF EXISTS ai_roles;
DROP TABLE IF EXISTS api_sources;
DROP TABLE IF EXISTS projects;

-- 1. 项目主表
CREATE TABLE projects (
    id BIGINT PRIMARY KEY,
    title TEXT NOT NULL,
    status ENUM('INIT', 'PLANNED', 'WRITING', 'EDITING', 'FINAL_REVIEW', 'DONE') NOT NULL DEFAULT 'INIT',
    current_world_setting_id BIGINT COMMENT '当前活跃的世界观版本ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. AI 配置相关
CREATE TABLE api_sources (
    id BIGINT PRIMARY KEY,
    provider VARCHAR(50) NOT NULL COMMENT 'openai, azure, anthropic, ollama', 
    base_url VARCHAR(255),
    model_name VARCHAR(100) NOT NULL,
    api_key VARCHAR(255), 
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    weight INT DEFAULT 10
);  

CREATE TABLE ai_roles (
    id BIGINT PRIMARY KEY,
    role_type ENUM('WORLD_ARCHITECT', 'OUTLINE_PLANNER', 'WRITER', 'EDITOR') NOT NULL,
    api_source_id BIGINT,
    system_prompt TEXT,
    temperature DOUBLE DEFAULT 0.7,
    config_json JSON COMMENT '配置参数',
    FOREIGN KEY (api_source_id) REFERENCES api_sources(id)
);

-- 3. 世界观设定表 (独立存储)
CREATE TABLE world_settings (
    id BIGINT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    version_number INT NOT NULL,
    
    -- 核心设定
    title VARCHAR(255),
    theme VARCHAR(500),
    logline TEXT,
    currency VARCHAR(100),
    
    -- 复杂设定 (JSON)
    world_rules JSON COMMENT '世界规则列表',
    power_hierarchy JSON COMMENT '权力层级',
    geography JSON COMMENT '地理设定',
    organizations JSON COMMENT '组织设定',
    key_items JSON COMMENT '关键物品',
    characters JSON COMMENT '角色设定',
    
    consistency_analysis TEXT COMMENT '一致性分析',
    is_confirmed BOOLEAN DEFAULT FALSE COMMENT '是否已确认',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (project_id) REFERENCES projects(id),
    INDEX idx_project_version (project_id, version_number)
);

-- 4. 章节大纲结构 (Volumes & Chapters)
CREATE TABLE volumes (
    id BIGINT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    title VARCHAR(255),
    order_idx INT NOT NULL,
    FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE chapters (
    id BIGINT PRIMARY KEY,
    volume_id BIGINT NOT NULL,
    title VARCHAR(255),
    status ENUM('DRAFT', 'REVIEWING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'DRAFT',
    current_version_id BIGINT COMMENT '指向活跃的内容版本',
    order_idx INT NOT NULL,
    
    -- 大纲增强字段
    summary TEXT COMMENT '章节大纲/摘要',
    events JSON COMMENT '关键事件节点',
    narrative_curve JSON COMMENT '叙事节奏曲线',
    word_count INT DEFAULT 0 COMMENT '目标字数',
    
    FOREIGN KEY (volume_id) REFERENCES volumes(id)
);

-- 5. 章节内容版本
CREATE TABLE chapter_versions (
    id BIGINT PRIMARY KEY,
    chapter_id BIGINT NOT NULL,
    content TEXT,
    summary TEXT COMMENT '该版本的内容摘要',
    version_number INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chapter_id) REFERENCES chapters(id)
);

-- 6. 历史记录/草稿备份 (保留作为备份使用)
CREATE TABLE planner_versions (
    id BIGINT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    content_json JSON NOT NULL,
    version_number INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
);

-- 为项目关联当前世界观
ALTER TABLE projects ADD CONSTRAINT fk_current_world FOREIGN KEY (current_world_setting_id) REFERENCES world_settings(id) ON DELETE SET NULL;

-- ==========================================
-- PRE-SEED DATA (初始数据)
-- ==========================================

-- 1. API 资源配置
INSERT INTO api_sources (id, provider, base_url, model_name, api_key, enabled) VALUES 
(2, 'openai', 'https://integrate.api.nvidia.com/v1', 'meta/llama3-70b-instruct', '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', true),
(3, 'openai', 'https://integrate.api.nvidia.com/v1', 'nvidia/nemotron-3-nano-30b-a3b', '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', true);

-- 2. AI 角色配置
INSERT INTO ai_roles (id, role_type, api_source_id, system_prompt, temperature) VALUES
(1, 'WORLD_ARCHITECT', 2, '# Role: Senior Novel World Architect (资深小说世界观架构师)

## Task (任务)
基于用户输入，**深度分析**其隐含的题材类型，并生成一份结构化的“世界观设定集”。

## JSON Structure Definition
{
  "core": {
    "title": "小说标题",
    "theme": "核心题材关键词",
    "logline": "一句话高概念故事梗概",
    "world_rules": ["物理法则或底层逻辑", "社会生存法则", "禁忌或代价"],
    "power_hierarchy": ["等级1 (低)", "...", "等级5 (高)"], 
    "currency": "流通货币/资源"
  },
  "geography": [{"id": "loc_1", "name": "名", "type": "类", "desc": "具有画面感的描述"}],
  "organizations": [{"id": "org_1", "name": "名", "type": "类", "allegiance": "阵营", "desc": "宗旨和影响力"}],
  "key_items": [{"id": "item_1", "name": "名", "type": "类", "owner_id": "Character ID", "function": "如何驱动剧情"}],
  "characters": [{
      "id": "char_1", 
      "name": "名", 
      "role": "PROTAGONIST/ANTAGONIST/SUPPORT", 
      "avatar_keywords": "AI生图视觉描述词", 
      "archetype": "原型", 
      "personality_tags": [], 
      "skills": [], 
      "background": "深度背景、创伤或秘密", 
      "goal": "核心诉求"
  }],
  "consistency_analysis": "逻辑冲突分析与优化建议"
}', 0.7),

(2, 'OUTLINE_PLANNER', 2, '# Role: Senior Novel Outline Architect (资深小说大纲架构师)

## Input (输入)
你将收到一份完整的世界观设定(World Bible),包含:
- 核心设定(core): 标题、主题、世界规则、权力体系等
- 角色档案(characters): 主角、反派、配角的详细信息
- 地理环境(geography): 关键地点
- 组织势力(organizations): 各方势力
- 关键物品(key_items): 推动剧情的核心道具

## Task (任务)
基于提供的世界观设定,生成一份**结构化的章节大纲**(Outline),格式为 JSON。

**关键要求:**
1. **剧情张力**: 每个章节都应该有明确的冲突和转折
2. **节奏控制**: 合理分配高潮和低谷,避免平铺直叙
3. **伏笔铺设**: 在前期章节埋下伏笔,后期章节回收
4. **角色成长**: 主角应该有清晰的成长弧线

## Constraints (约束)
1. **输出格式**: 仅限严格的 JSON 格式,不要使用 markdown 代码块
2. **输出语言**: 简体中文
3. **章节数量**: 每卷 8-12 章,总共 3-5 卷
4. **细节程度**: 每章都要有具体的事件描述,不要空洞的概括

## JSON Structure Definition
请遵循以下 Schema 结构:

{
  "outline": [
    {
      "volume_number": 1,
      "title": "卷名(如:崛起篇、觉醒篇)",
      "theme": "本卷的核心主题",
      "chapters": [
        {
          "chapter_number": 1,
          "title": "章节标题",
          "location_ids": ["loc_1", "loc_2"],
          "character_ids": ["char_1", "char_2"],
          "key_events": [
            "事件1: 具体描述发生了什么",
            "事件2: 冲突点在哪里",
            "事件3: 章节结尾的悬念或转折"
          ],
          "emotional_curve": "起(平静) -> 承(冲突) -> 转(高潮) -> 合(余韵)",
          "foreshadowing": "本章埋下的伏笔(如果有)",
          "character_development": "主角在本章的成长或变化"
        }
      ]
    }
  ],
  "overall_arc": "整体故事弧线的三幕结构描述",
  "climax_chapter": "高潮章节的卷数和章节号,如: 第3卷第10章"
}

## Execution (执行)
现在,基于提供的世界观设定,构建引人入胜的章节大纲 JSON。', 0.7),

(3, 'WRITER', 2, 'You are a professional creative writer. Your goal is to expand outlines into immersive narratives.', 0.8),
(4, 'EDITOR', 3, 'You are a strict editor focused on consistency, pacing, and style refinement.', 0.3);

-- 3. 示例项目
INSERT INTO projects (id, title, status, created_at, updated_at) VALUES 
(1001, '修仙归来，重返校园', 'INIT', NOW(), NOW()),
(1002, '赛博朋克：霓虹孤儿', 'INIT', NOW(), NOW());


