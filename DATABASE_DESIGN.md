# NovelOS 数据存储架构设计

## 问题分析

当前存在的问题:

1. **大纲数据混在 `planner_versions` 中** - 世界观和大纲都存在同一个表,难以区分
2. **大纲数据未结构化存储** - 只是 JSON 字符串,查询和展示不便
3. **章节内容存储不完整** - 缺少大纲元数据(关键事件、情感曲线等)

## 新的数据库设计

### 核心理念

**分离关注点**:

- `planner_versions` - 只存储**世界观**(World Bible)
- `outline_versions` - 存储**大纲结构**(Outline)
- `volumes` - 存储**卷信息**
- `chapters` - 存储**章节基本信息**
- `chapter_outlines` - 存储**章节大纲元数据**(关键事件、伏笔等)
- `chapter_versions` - 存储**章节完整内容**

### 表结构设计

```sql
-- ============================================
-- 1. 项目表 (保持不变)
-- ============================================
CREATE TABLE projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title TEXT NOT NULL,
    status ENUM('INIT', 'PLANNED', 'WRITING', 'EDITING', 'FINAL_REVIEW', 'DONE') NOT NULL DEFAULT 'INIT',
    current_world_version_id BIGINT COMMENT '当前使用的世界观版本',
    current_outline_version_id BIGINT COMMENT '当前使用的大纲版本',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- 2. 世界观版本表 (重命名,职责更清晰)
-- ============================================
CREATE TABLE world_versions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    content_json JSON NOT NULL COMMENT 'World Bible JSON (core, geography, characters, organizations, key_items)',
    version_number INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id),
    INDEX idx_project_version (project_id, version_number)
);

-- ============================================
-- 3. 大纲版本表 (新增)
-- ============================================
CREATE TABLE outline_versions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    world_version_id BIGINT NOT NULL COMMENT '基于哪个世界观生成的大纲',
    overall_arc TEXT COMMENT '整体故事弧线描述',
    climax_info VARCHAR(255) COMMENT '高潮章节信息,如: 第3卷第10章',
    version_number INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id),
    FOREIGN KEY (world_version_id) REFERENCES world_versions(id),
    INDEX idx_project_version (project_id, version_number)
);

-- ============================================
-- 4. 卷表 (优化)
-- ============================================
CREATE TABLE volumes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    outline_version_id BIGINT NOT NULL COMMENT '属于哪个大纲版本',
    volume_number INT NOT NULL COMMENT '卷号',
    title VARCHAR(255) NOT NULL COMMENT '卷名,如: 崛起篇',
    theme VARCHAR(500) COMMENT '本卷核心主题',
    order_idx INT NOT NULL COMMENT '排序索引',
    FOREIGN KEY (outline_version_id) REFERENCES outline_versions(id),
    INDEX idx_outline_volume (outline_version_id, volume_number)
);

-- ============================================
-- 5. 章节表 (优化)
-- ============================================
CREATE TABLE chapters (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    volume_id BIGINT NOT NULL,
    chapter_number INT NOT NULL COMMENT '章节号',
    title VARCHAR(255) NOT NULL COMMENT '章节标题',
    status ENUM('DRAFT', 'REVIEWING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'DRAFT',
    current_version_id BIGINT COMMENT '当前使用的章节内容版本',
    order_idx INT NOT NULL,
    FOREIGN KEY (volume_id) REFERENCES volumes(id),
    INDEX idx_volume_chapter (volume_id, chapter_number)
);

-- ============================================
-- 6. 章节大纲元数据表 (新增)
-- ============================================
CREATE TABLE chapter_outlines (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    chapter_id BIGINT NOT NULL,
    location_ids JSON COMMENT '地点ID列表,如: ["loc_1", "loc_2"]',
    character_ids JSON COMMENT '角色ID列表,如: ["char_1", "char_2"]',
    key_events JSON COMMENT '关键事件列表',
    emotional_curve VARCHAR(500) COMMENT '情感曲线描述',
    foreshadowing TEXT COMMENT '伏笔铺设',
    character_development TEXT COMMENT '角色成长描述',
    FOREIGN KEY (chapter_id) REFERENCES chapters(id),
    UNIQUE KEY uk_chapter (chapter_id)
);

-- ============================================
-- 7. 章节内容版本表 (优化)
-- ============================================
CREATE TABLE chapter_versions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    chapter_id BIGINT NOT NULL,
    content LONGTEXT COMMENT '章节完整内容',
    summary TEXT COMMENT '章节摘要(用于上下文记忆)',
    word_count INT COMMENT '字数统计',
    version_number INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chapter_id) REFERENCES chapters(id),
    INDEX idx_chapter_version (chapter_id, version_number)
);
```

## 数据流程

### 1. 生成世界观

```
用户输入创意 
  → AI 生成 World Bible (JSON)
  → 存入 world_versions 表
  → 更新 projects.current_world_version_id
```

### 2. 生成大纲

```
读取 world_versions.content_json
  → AI 生成 Outline (JSON)
  → 解析 JSON:
     - 创建 outline_versions 记录
     - 为每个 volume 创建 volumes 记录
     - 为每个 chapter 创建 chapters 记录
     - 为每个 chapter 创建 chapter_outlines 记录
  → 更新 projects.current_outline_version_id
```

### 3. 生成章节内容

```
读取 chapter_outlines (关键事件、伏笔等)
  → 读取 world_versions (世界观背景)
  → AI 生成章节完整内容
  → 存入 chapter_versions 表
  → 更新 chapters.current_version_id
```

## 前端展示

### Outline 页面数据结构

```typescript
interface OutlineData {
  outlineVersion: {
    id: number;
    overallArc: string;
    climaxInfo: string;
  };
  volumes: Array<{
    id: number;
    volumeNumber: number;
    title: string;
    theme: string;
    chapters: Array<{
      id: number;
      chapterNumber: number;
      title: string;
      status: string;
      outline: {
        locationIds: string[];
        characterIds: string[];
        keyEvents: string[];
        emotionalCurve: string;
        foreshadowing: string;
        characterDevelopment: string;
      };
    }>;
  }>;
}
```

### 后端 API 设计

```java
// 获取大纲
GET /api/projects/{id}/outline
Response: OutlineData

// 保存大纲(从 AI 生成的 JSON 解析并存储)
POST /api/projects/{id}/outline/generate
Request: { worldVersionId: number }
Response: OutlineData

// 获取章节内容
GET /api/chapters/{id}/content
Response: { 
  chapter: Chapter,
  outline: ChapterOutline,
  currentVersion: ChapterVersion 
}

// 生成章节内容
POST /api/chapters/{id}/generate
Response: ChapterVersion
```

## 优势

1. **数据结构清晰** - 世界观、大纲、章节内容分离
2. **易于查询** - 可以直接查询某卷有多少章节,某章节的大纲信息
3. **版本管理** - 世界观和大纲都支持版本控制
4. **灵活扩展** - 可以轻松添加新字段(如章节字数统计、阅读时长等)
5. **前端友好** - 结构化数据便于前端展示和交互

## 迁移策略

### 方案 A: 渐进式迁移

1. 保留现有 `planner_versions` 表
2. 添加新表 `world_versions`, `outline_versions` 等
3. 新数据使用新表,旧数据保持兼容

### 方案 B: 一次性迁移

1. 删除现有表
2. 创建新表结构
3. 重新初始化数据

**推荐**: 方案 B (因为项目还在早期阶段,数据量小)

## 实施步骤

1. ✅ 设计表结构(已完成)
2. 📝 更新 schema.sql
3. 📝 创建对应的 Entity 类
4. 📝 创建 Mapper 接口
5. 📝 更新 Service 层逻辑
6. 📝 更新 Controller API
7. 📝 更新前端 Store 和组件
8. 📝 测试完整流程
