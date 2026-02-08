# NovelOS 数据存储重构方案

## 表关联关系图（重构后）

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           NovelOS 数据库 ER 图                                │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐
│   api_sources    │ ◄─────┐
├──────────────────┤       │
│ id (PK)          │       │
│ provider         │       │ 1
│ base_url         │       │
│ model_name       │       │
│ api_key          │       │
│ enabled          │       │
│ weight           │       │
└──────────────────┘       │
                           │
                           │
                    ┌──────┴──────┐
                    │  ai_roles   │
                    ├─────────────┤
                    │ id (PK)     │
                    │ role_type   │
                    │ api_source_id (FK) │
                    │ system_prompt │
                    │ temperature │
                    │ config_json │
                    └─────────────┘


┌─────────────────────────────────────────────────────────────────────────────┐
│                              核心业务表                                        │
└─────────────────────────────────────────────────────────────────────────────┘

                    ┌──────────────────┐
                    │    projects      │
                    ├──────────────────┤
                    │ id (PK)          │
                    │ title            │
                    │ status           │
                    │ current_world_setting_id (FK) ──┐
                    │ created_at       │              │
                    │ updated_at       │              │
                    └────────┬─────────┘              │
                             │                        │
                             │ 1                      │
                             │                        │
                ┌────────────┼────────────┐           │
                │            │            │           │
                │ *          │ *          │ *         │ 1
                │            │            │           │
    ┌───────────▼─────┐  ┌──▼──────────┐ │  ┌────────▼──────────┐
    │ world_settings  │  │   volumes   │ │  │  chapter_versions │
    ├─────────────────┤  ├─────────────┤ │  ├───────────────────┤
    │ id (PK)         │  │ id (PK)     │ │  │ id (PK)           │
    │ project_id (FK) │  │ project_id (FK)│ │ chapter_id (FK)   │
    │ version_number  │  │ title       │ │  │ content           │
    │ title           │  │ order_idx   │ │  │ summary           │
    │ theme           │  └──────┬──────┘ │  │ version_number    │
    │ logline         │         │        │  │ created_at        │
    │ currency        │         │ 1      │  └───────────────────┘
    │ world_rules (JSON)│       │        │
    │ power_hierarchy (JSON)│   │ *      │
    │ geography (JSON)│  ┌──────▼──────┐ │
    │ organizations (JSON)│ chapters   │ │
    │ key_items (JSON)│  ├─────────────┤ │
    │ characters (JSON)│  │ id (PK)     │ │
    │ consistency_analysis│ volume_id (FK)│
    │ is_confirmed    │  │ title       │ │
    │ created_at      │  │ summary     │ │
    └─────────────────┘  │ status      │ │
                         │ current_version_id (FK) ─┘
                         │ order_idx   │
                         │ events (JSON)│
                         │ narrative_curve (JSON)│
                         │ word_count  │
                         └─────────────┘
```

## 表关联关系详细说明

### 1. 核心项目表：`projects`

**关联关系：**

- `projects.current_world_setting_id` → `world_settings.id` (多对一)
  - 一个项目指向当前使用的世界观版本
  - 可以为 NULL（项目刚创建时）

**一对多关系：**

- `projects` → `world_settings` (1:N)
  - 一个项目可以有多个世界观版本（历史版本）
- `projects` → `volumes` (1:N)
  - 一个项目可以有多个卷
- `projects` → `chapter_versions` (1:N，间接)
  - 通过 volumes → chapters → chapter_versions

---

### 2. 世界观表：`world_settings`

**关联关系：**

- `world_settings.project_id` → `projects.id` (多对一)
  - 多个世界观版本属于同一个项目

**字段说明：**

- `version_number`: 版本号（1, 2, 3...）
- `is_confirmed`: 是否为确认版本（用户可以保存多个草稿，选择一个确认）
- JSON 字段存储复杂数据：
  - `world_rules`: `["规则1", "规则2"]`
  - `geography`: `[{id, name, type, desc}, ...]`
  - `characters`: `[{id, name, role, skills, ...}, ...]`

**唯一约束：**

- `UNIQUE(project_id, version_number)` - 同一项目的版本号不重复

---

### 3. 卷表：`volumes`

**关联关系：**

- `volumes.project_id` → `projects.id` (多对一)
  - 多个卷属于同一个项目

**一对多关系：**

- `volumes` → `chapters` (1:N)
  - 一个卷包含多个章节

**字段说明：**

- `order_idx`: 卷的顺序（第一卷、第二卷...）

---

### 4. 章节表：`chapters`

**关联关系：**

- `chapters.volume_id` → `volumes.id` (多对一)
  - 多个章节属于同一个卷
- `chapters.current_version_id` → `chapter_versions.id` (多对一)
  - 指向当前使用的章节内容版本

**一对多关系：**

- `chapters` → `chapter_versions` (1:N)
  - 一个章节可以有多个内容版本（草稿、修订版等）

**新增字段（重构后）：**

- `summary`: 章节大纲摘要
- `events`: JSON 字段，存储章节内的关键事件节点
- `narrative_curve`: JSON 字段，存储叙事节奏曲线数据
- `word_count`: 目标字数

---

### 5. 章节版本表：`chapter_versions`

**关联关系：**

- `chapter_versions.chapter_id` → `chapters.id` (多对一)
  - 多个版本属于同一个章节

**字段说明：**

- `content`: 章节正文内容（TEXT 类型，可存储长文本）
- `summary`: 章节摘要（用于记忆系统）
- `version_number`: 版本号（1, 2, 3...）

---

### 6. AI 配置表：`api_sources` 和 `ai_roles`

**关联关系：**

- `ai_roles.api_source_id` → `api_sources.id` (多对一)
  - 一个 AI 角色使用一个 API 源
  - 一个 API 源可以被多个角色使用

**说明：**

- 这两个表与业务数据解耦，纯粹用于 AI 配置
- 不直接关联到 projects、world_settings 等业务表

---

## 数据流向图

```
用户创建项目
    ↓
[projects] 创建记录 (status=INIT)
    ↓
用户输入创意 → 生成世界观
    ↓
[world_settings] 创建版本1 (version_number=1)
    ↓
[projects.current_world_setting_id] 指向版本1
    ↓
用户确认世界观 → 生成大纲
    ↓
[volumes] 创建卷1, 卷2...
    ↓
[chapters] 创建章节1-1, 1-2, 2-1...
    ↓
用户开始写作
    ↓
[chapter_versions] 创建章节内容版本1
    ↓
[chapters.current_version_id] 指向版本1
    ↓
用户修订章节
    ↓
[chapter_versions] 创建版本2
    ↓
[chapters.current_version_id] 更新为版本2
```

---

## 关键约束和索引

### 外键约束

```sql
-- world_settings
FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE

-- volumes
FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE

-- chapters
FOREIGN KEY (volume_id) REFERENCES volumes(id) ON DELETE CASCADE
FOREIGN KEY (current_version_id) REFERENCES chapter_versions(id) ON DELETE SET NULL

-- chapter_versions
FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE

-- projects
FOREIGN KEY (current_world_setting_id) REFERENCES world_settings(id) ON DELETE SET NULL
```

### 唯一约束

```sql
-- world_settings: 同一项目的版本号唯一
UNIQUE KEY unique_project_version (project_id, version_number)

-- volumes: 同一项目的卷顺序唯一
UNIQUE KEY unique_project_order (project_id, order_idx)

-- chapters: 同一卷的章节顺序唯一
UNIQUE KEY unique_volume_order (volume_id, order_idx)
```

### 索引优化

```sql
-- 常用查询优化
CREATE INDEX idx_world_project ON world_settings(project_id, version_number DESC);
CREATE INDEX idx_volume_project ON volumes(project_id, order_idx);
CREATE INDEX idx_chapter_volume ON chapters(volume_id, order_idx);
CREATE INDEX idx_chapter_version ON chapter_versions(chapter_id, version_number DESC);
```

---

## 问题分析

### 当前问题

1. **世界观**和**章节大纲**都混在 `planner_versions` 表的 `content_json` 字段中
2. 数据类型不同但存储在同一个表，导致：
   - 查询困难（需要解析 JSON 才能判断是世界观还是大纲）
   - 版本管理混乱（世界观版本和大纲版本混在一起）
   - 难以单独更新世界观或大纲
   - 前端加载时需要复杂的判断逻辑

### 核心需求

1. **世界观**应该独立存储，支持版本管理
2. **章节大纲**应该拆分为结构化的 `volumes` 和 `chapters` 表（已存在但未使用）
3. 保持数据一致性和完整性
4. 支持历史版本追溯

---

## 重构方案

### 方案 A：完全拆分（推荐）

#### 1. 新增 `world_settings` 表

```sql
CREATE TABLE world_settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    version_number INT NOT NULL,
    
    -- 核心设定
    title VARCHAR(255),
    theme VARCHAR(500),
    logline TEXT,
    currency VARCHAR(100),
    
    -- JSON 字段存储复杂数据
    world_rules JSON COMMENT '世界规则列表',
    power_hierarchy JSON COMMENT '权力层级列表',
    
    -- 世界观元素
    geography JSON COMMENT '地理位置数组',
    organizations JSON COMMENT '组织机构数组',
    key_items JSON COMMENT '关键物品数组',
    characters JSON COMMENT '角色数组',
    
    -- 元数据
    consistency_analysis TEXT COMMENT '一致性分析',
    is_confirmed BOOLEAN DEFAULT FALSE COMMENT '是否已确认',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (project_id) REFERENCES projects(id),
    UNIQUE KEY unique_project_version (project_id, version_number)
);
```

#### 2. 修改 `projects` 表

```sql
ALTER TABLE projects 
ADD COLUMN current_world_setting_id BIGINT COMMENT '当前使用的世界观版本',
ADD FOREIGN KEY (current_world_setting_id) REFERENCES world_settings(id);

-- 移除旧的 current_planner_version_id（或保留用于兼容）
```

#### 3. 充分利用现有的 `volumes` 和 `chapters` 表

当前这两个表已经存在但未被使用，我们将：

**修改 `chapters` 表，增加大纲相关字段：**

```sql
ALTER TABLE chapters
ADD COLUMN summary TEXT COMMENT '章节摘要/大纲',
ADD COLUMN events JSON COMMENT '章节事件节点',
ADD COLUMN narrative_curve JSON COMMENT '叙事节奏曲线',
ADD COLUMN word_count INT DEFAULT 0 COMMENT '目标字数';
```

#### 4. 废弃或重命名 `planner_versions` 表

**选项 1：完全废弃**

- 将现有数据迁移到新表后删除

**选项 2：重命名为 `legacy_plans`**

- 保留用于数据迁移和历史追溯
- 新功能不再使用

---

### 数据迁移策略

#### 步骤 1：创建新表

```sql
-- 执行上述 CREATE TABLE world_settings
-- 执行上述 ALTER TABLE 语句
```

#### 步骤 2：数据迁移脚本

```java
// 伪代码示例
public void migrateData() {
    List<PlannerVersion> oldPlans = plannerMapper.selectAll();
    
    for (PlannerVersion plan : oldPlans) {
        JSONObject json = JSON.parseObject(plan.getContentJson());
        
        // 判断是世界观还是大纲
        if (json.containsKey("core") || json.containsKey("characters")) {
            // 迁移到 world_settings
            WorldSetting ws = new WorldSetting();
            ws.setProjectId(plan.getProjectId());
            ws.setVersionNumber(plan.getVersionNumber());
            // ... 设置其他字段
            worldSettingMapper.insert(ws);
            
        } else if (json.containsKey("outline")) {
            // 迁移到 volumes + chapters
            JSONArray outline = json.getJSONArray("outline");
            for (int i = 0; i < outline.size(); i++) {
                JSONObject vol = outline.getJSONObject(i);
                Volume volume = new Volume();
                volume.setProjectId(plan.getProjectId());
                volume.setTitle(vol.getString("title"));
                volume.setOrderIdx(i + 1);
                volumeMapper.insert(volume);
                
                JSONArray chapters = vol.getJSONArray("chapters");
                for (int j = 0; j < chapters.size(); j++) {
                    JSONObject chap = chapters.getJSONObject(j);
                    Chapter chapter = new Chapter();
                    chapter.setVolumeId(volume.getId());
                    chapter.setTitle(chap.getString("title"));
                    chapter.setSummary(chap.getString("summary"));
                    chapter.setOrderIdx(j + 1);
                    chapterMapper.insert(chapter);
                }
            }
        }
    }
}
```

#### 步骤 3：更新业务逻辑

**后端修改：**

1. 新增 `WorldSettingMapper` 和 `WorldSetting` 实体
2. 修改 `ProjectService`：
   - `generateWorld()` → 保存到 `world_settings` 表
   - `generateOutline()` → 保存到 `volumes` + `chapters` 表
3. 修改 `ProjectController`：
   - 新增 `/api/projects/{id}/world` 获取世界观
   - 新增 `/api/projects/{id}/outline` 获取大纲

**前端修改：**

1. 修改 `project.ts` store：
   - 分离 `worldSettings` 和 `outlineData` 的加载逻辑
   - 使用不同的 API 端点
2. 修改 `World.vue`：
   - 直接从 `/api/projects/{id}/world` 加载数据
3. 修改 `Outline.vue`：
   - 直接从 `/api/projects/{id}/outline` 加载数据

---

### 方案 B：最小改动方案（不推荐）

保留 `planner_versions` 表，但增加 `content_type` 字段区分：

```sql
ALTER TABLE planner_versions
ADD COLUMN content_type ENUM('WORLD', 'OUTLINE') NOT NULL DEFAULT 'WORLD';
```

**缺点：**

- 仍然混在一起，只是加了标记
- 查询仍需过滤
- 无法充分利用关系型数据库的优势

---

## 推荐方案总结

**采用方案 A（完全拆分）**

### 优点

1. ✅ 数据结构清晰，职责分明
2. ✅ 查询性能更好（无需解析 JSON）
3. ✅ 支持独立的版本管理
4. ✅ 充分利用现有的 `volumes` 和 `chapters` 表
5. ✅ 便于后续扩展（如章节内事件、角色关系图等）

### 实施步骤

1. **第一阶段**：创建 `world_settings` 表，修改 `projects` 表
2. **第二阶段**：数据迁移（可选择保留 `planner_versions` 作为备份）
3. **第三阶段**：修改后端业务逻辑和 API
4. **第四阶段**：修改前端数据加载逻辑
5. **第五阶段**：测试验证，清理旧代码

### 风险评估

- **低风险**：数据迁移可以逐步进行，保留旧表作为备份
- **中等工作量**：需要修改后端和前端代码，但逻辑清晰
- **高收益**：长期维护性和扩展性大幅提升

---

## 需要确认的问题

1. **是否采用方案 A（完全拆分）？**
2. **是否保留 `planner_versions` 表作为历史备份？**
3. **数据迁移是否需要支持回滚？**
4. **是否需要我立即开始编码实现？**

请确认后我将开始实施。
