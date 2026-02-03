-- Drop tables if they exist to ensure clean state
DROP TABLE IF EXISTS chapter_versions;
DROP TABLE IF EXISTS chapters;
DROP TABLE IF EXISTS volumes;
DROP TABLE IF EXISTS planner_versions;
DROP TABLE IF EXISTS ai_roles;
DROP TABLE IF EXISTS api_sources;
DROP TABLE IF EXISTS projects;

-- Create Tables

CREATE TABLE projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title TEXT NOT NULL,
    status ENUM('INIT', 'PLANNED', 'WRITING', 'EDITING', 'FINAL_REVIEW', 'DONE') NOT NULL DEFAULT 'INIT',
    current_planner_version_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE api_sources (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    provider VARCHAR(50) NOT NULL COMMENT 'openai, azure, anthropic, ollama', 
    base_url VARCHAR(255),
    model_name VARCHAR(100) NOT NULL,
    api_key VARCHAR(255), 
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    weight INT DEFAULT 10
);

CREATE TABLE ai_roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    role_type ENUM('PLANNER', 'WORLD_ARCHITECT', 'OUTLINE_PLANNER', 'WRITER', 'EDITOR') NOT NULL,
    api_source_id BIGINT,
    system_prompt TEXT,
    temperature DOUBLE DEFAULT 0.7,
    config_json JSON COMMENT 'LangChain4j Specific Params',
    FOREIGN KEY (api_source_id) REFERENCES api_sources(id)
);

CREATE TABLE planner_versions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    content_json JSON NOT NULL, -- Full world setting & outline
    version_number INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE volumes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    title VARCHAR(255),
    order_idx INT NOT NULL,
    FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE chapters (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    volume_id BIGINT NOT NULL,
    title VARCHAR(255),
    status ENUM('DRAFT', 'REVIEWING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'DRAFT',
    current_version_id BIGINT,
    order_idx INT NOT NULL,
    FOREIGN KEY (volume_id) REFERENCES volumes(id)
);

CREATE TABLE chapter_versions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    chapter_id BIGINT NOT NULL,
    content TEXT,
    summary TEXT, -- For memory
    version_number INT NOT NULL,
    planner_version_id BIGINT NOT NULL, -- Bind to specific plan
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chapter_id) REFERENCES chapters(id),
    FOREIGN KEY (planner_version_id) REFERENCES planner_versions(id)
);

-- PRE-SEED DATA
INSERT INTO api_sources (provider, base_url, model_name, api_key, enabled) VALUES 
('openai', 'https://api.openai.com/v1', 'gpt-4', 'demo', true);
INSERT INTO api_sources (provider, base_url, model_name, api_key, enabled) VALUES 
('openai', 'https://integrate.api.nvidia.com/v1', 'meta/llama3-70b-instruct', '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', true);
INSERT INTO api_sources (provider, base_url, model_name, api_key, enabled) VALUES 
('openai', 'https://integrate.api.nvidia.com/v1', 'nvidia/nemotron-3-nano-30b-a3b', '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', true);




-- INSERT INTO ai_roles (role_type, api_source_id, system_prompt, temperature) VALUES
-- ('PLANNER', 1, 'You are a professional novel planner. Your output MUST be strictly valid JSON without any markdown code fences or prefixes. The format must be: { \"title\": \"Novel Title\", \"outline\": [ { \"title\": \"Volume 1 Title\", \"chapters\": [ { \"title\": \"Chapter 1 Title\", \"summary\": \"Chapter summary\" } ] } ] }', 0.7),
-- ('WRITER', 1, 'You are a creative writer.', 0.8),
-- ('EDITOR', 1, 'You are a strict editor.', 0.3);

INSERT INTO ai_roles (role_type, api_source_id, system_prompt, temperature) VALUES
('WORLD_ARCHITECT', 2, '# Role: Senior Novel World Architect (资深小说世界观架构师)

## User Input (用户输入)
Novel Theme/Idea: {{用户输入的小说主题}}

## Task (任务)
基于用户输入，**深度分析**其隐含的题材类型（如科幻、悬疑、历史、奇幻等），并生成一份结构化的“世界观设定集”（World Bible，格式为 JSON）。

**关键要求（CRITICAL）：** 不要局限于特定流派。你必须根据**当前题材的逻辑**，动态定义数据字段的内容。
- **权力体系 (Hierarchy)：** 在这个世界里，衡量一个人地位或强度的标准是什么？
- **关键物品 (Items)：** 推动剧情发展的核心资源是什么？
- **核心冲突 (Conflict)：** 这个题材特有的矛盾点在哪里？

## Constraints (约束)
1. **输出格式：** 仅限严格的 JSON 格式。不要使用 markdown 代码块（```），不要包含任何对话或解释性文字。
2. **输出语言：** 简体中文 (Simplified Chinese)。
3. **细节程度：** 极高。拒绝由 AI 产生的通用废话，必须具体且有创意。

## JSON Structure Definition (Fully Dynamic)
请遵循以下 Schema 结构，**根据题材自动适配所有字段的值**：

{
  "core": {
    "title": "小说标题",
    "theme": "核心题材关键词（例如：克苏鲁、赛博朋克、维多利亚时代、太空歌剧）",
    "logline": "一句话高概念故事梗概",
    "world_rules": [
      "法则 1（这个世界的物理法则或底层逻辑，例如：理智值会随知识增加而降低 或 重力是地球的0.5倍）",
      "法则 2（社会生存法则，例如：富人居住在云端，穷人在地底）",
      "法则 3（禁忌或代价）"
    ],
    "power_hierarchy": ["等级/阶层 1 (低)", "等级/阶层 2", "...", "等级/阶层 5 (高)"], 
    "currency": "流通货币/资源名称（例如：瓶盖、信用点、理智、时间、灵魂）"
  },
  "geography": [
    {
      "id": "loc_1",
      "name": "地点名称",
      "type": "根据题材定义（如：空间站、案发现场、远古遗迹、平民窟）",
      "desc": "极具画面感的氛围描述，以及该地点在故事中的功能"
    }
  ],
  "organizations": [
    {
      "id": "org_1",
      "name": "组织名称",
      "type": "根据题材定义（如：星际联邦、古神教团、跨国财阀、调查局）",
      "allegiance": "Ally (盟友) / Rival (敌对) / Neutral (中立)",
      "desc": "该组织的宗旨、拥有的资源及对世界的影响力"
    }
  ],
  "key_items": [
    {
      "id": "item_1",
      "name": "物品名称",
      "type": "资产/工具/证据/武器/概念",
      "owner_id": "拥有者的 Character ID",
      "function": "该物品如何驱动剧情发展（核心麦高芬）"
    }
  ],
  "characters": [
    {
      "id": "char_1",
      "name": "角色姓名",
      "role": "PROTAGONIST (主角) / ANTAGONIST (反派) / SUPPORT (配角)",
      "avatar_keywords": "用于 AI 生成头像的英文视觉描述词",
      "archetype": "原型（例如：流浪黑客、旧日支配者信徒、失忆间谍）",
      "personality_tags": ["标签1", "标签2"],
      "skills": ["符合题材的技能 A", "符合题材的技能 B"], 
      "background": "深度背景故事，包含创伤或秘密",
      "goal": "在当前世界观下的核心诉求"
    }
  ],
  "consistency_analysis": "作为一个严谨的架构师，分析上述设定中是否存在逻辑冲突，并针对该题材提出优化建议。"
}

## Execution (执行)
现在,深度分析用户的输入,构建专属的世界观 JSON。', 0.7),

('OUTLINE_PLANNER', 2, '# Role: Senior Novel Outline Architect (资深小说大纲架构师)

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

('WRITER', 2, 'You are a creative writer.', 0.8),
('EDITOR', 3, 'You are a strict editor.', 0.3);





INSERT INTO `novelos`.`projects` (`id`, `title`, `status`, `current_planner_version_id`, `created_at`, `updated_at`) VALUES (1, '模仿小说《逆天邪神》 1. 核心基调：【热血】与【逆天】。主角必须有一种“若天压我，劈开这天”的狂傲与不屈。 2. 情感极端：主角对敌人冷酷无情（杀伐果断，斩草除根），对亲友极度护短（触之必死）。 3. 节奏把控：遵循“压抑 -> 爆发 -> 震惊全场”的节奏（俗称“打脸”）。 4. 力量体系：强调等级森严，但主角拥有跨级挑战的能力（依靠绝世血脉或神器）。 5. 描写风格：战斗场面要宏大，招式名称要华丽中二，注重环境破坏和旁观者的心理震惊描写。  【必要元素】： 1. 开局设定：主角身负血海深仇，或因先天缺陷被家族遗弃/羞辱（废柴流），但他其实拥有前世的记忆或顶级的神物。 2. 金手指（Golden Finger）：设计一个极其霸道的“外挂”。    - 参考：类似于“天毒珠”的辅助神器（能解百毒/炼丹）。    - 参考：类似于“邪神玄脉”的核心天赋（能容纳所有属性，无限狂暴）。 3. 身份反差：主角表面只有低微的玄力，但实际上拥有惊人的医术、阵法或炼丹术，以此来“扮猪吃虎”。 4. 冲突来源：    - 傲慢的世家子弟（用来被打脸）。    - 冰冷的未婚妻/宗门圣女（后续会被征服或悔婚）。    - 觊觎主角宝物的上古老怪。 5. 地图换挡：从下界小城 -> 帝国 -> 圣地 -> 神界等', 'INIT', NULL, '2026-02-01 22:30:09', '2026-02-01 22:30:09');
INSERT INTO `novelos`.`projects` (`id`, `title`, `status`, `current_planner_version_id`, `created_at`, `updated_at`) VALUES (2, '我重生在都市，横扫商场', 'INIT', NULL, '2026-02-01 23:05:24', '2026-02-01 23:05:24');
INSERT INTO `novelos`.`projects` (`id`, `title`, `status`, `current_planner_version_id`, `created_at`, `updated_at`) VALUES (3, '仙尊归来，重返都市', 'INIT', NULL, '2026-02-02 01:12:51', '2026-02-02 01:12:51');
INSERT INTO `novelos`.`projects` (`id`, `title`, `status`, `current_planner_version_id`, `created_at`, `updated_at`) VALUES (4, '模仿小说《逆天邪神》 1. 核心基调：【热血】与【逆天】。主角必须有一种“若天压我，劈开这天”的狂傲与不屈。 2. 情感极端：主角对敌人冷酷无情（杀伐果断，斩草除根），对亲友极度护短（触之必死）。 3. 节奏把控：遵循“压抑 -> 爆发 -> 震惊全场”的节奏（俗称“打脸”）。 4. 力量体系：强调等级森严，但主角拥有跨级挑战的能力（依靠绝世血脉或神器）。 5. 描写风格：战斗场面要宏大，招式名称要华丽中二，注重环境破坏和旁观者的心理震惊描写。  【必要元素】： 1. 开局设定：主角身负血海深仇，或因先天缺陷被家族遗弃/羞辱（废柴流），但他其实拥有前世的记忆或顶级的神物。 2. 金手指（Golden Finger）：设计一个极其霸道的“外挂”。    - 参考：类似于“天毒珠”的辅助神器（能解百毒/炼丹）。    - 参考：类似于“邪神玄脉”的核心天赋（能容纳所有属性，无限狂暴）。 3. 身份反差：主角表面只有低微的玄力，但实际上拥有惊人的医术、阵法或炼丹术，以此来“扮猪吃虎”。 4. 冲突来源：    - 傲慢的世家子弟（用来被打脸）。    - 冰冷的未婚妻/宗门圣女（后续会被征服或悔婚）。    - 觊觎主角宝物的上古老怪。 5. 地图换挡：从下界小城 -> 帝国 -> 圣地 -> 神界等', 'INIT', NULL, '2026-02-02 01:27:25', '2026-02-02 01:27:25');
INSERT INTO `novelos`.`projects` (`id`, `title`, `status`, `current_planner_version_id`, `created_at`, `updated_at`) VALUES (5, '模仿小说《逆天邪神》 1. 核心基调：【热血】与【逆天】。主角必须有一种“若天压我，劈开这天”的狂傲与不屈。 2. 情感极端：主角对敌人冷酷无情（杀伐果断，斩草除根），对亲友极度护短（触之必死）。 3. 节奏把控：遵循“压抑 -> 爆发 -> 震惊全场”的节奏（俗称“打脸”）。 4. 力量体系：强调等级森严，但主角拥有跨级挑战的能力（依靠绝世血脉或神器）。 5. 描写风格：战斗场面要宏大，招式名称要华丽中二，注重环境破坏和旁观者的心理震惊描写。  【必要元素】： 1. 开局设定：主角身负血海深仇，或因先天缺陷被家族遗弃/羞辱（废柴流），但他其实拥有前世的记忆或顶级的神物。 2. 金手指（Golden Finger）：设计一个极其霸道的“外挂”。    - 参考：类似于“天毒珠”的辅助神器（能解百毒/炼丹）。    - 参考：类似于“邪神玄脉”的核心天赋（能容纳所有属性，无限狂暴）。 3. 身份反差：主角表面只有低微的玄力，但实际上拥有惊人的医术、阵法或炼丹术，以此来“扮猪吃虎”。 4. 冲突来源：    - 傲慢的世家子弟（用来被打脸）。    - 冰冷的未婚妻/宗门圣女（后续会被征服或悔婚）。    - 觊觎主角宝物的上古老怪。 5. 地图换挡：从下界小城 -> 帝国 -> 圣地 -> 神界等', 'INIT', NULL, '2026-02-02 01:36:09', '2026-02-02 01:36:09');

INSERT INTO `novelos`.`planner_versions` (`id`, `project_id`, `content_json`, `version_number`, `created_at`) VALUES (1, 1, '{\"core\": {\"theme\": \"热血逆天\", \"title\": \"逆天邪神\", \"logline\": \"一个被家族遗弃的废柴流少年，拥有前世记忆和顶级神物，誓要逆天改命。\", \"currency\": \"玄力值\", \"world_rules\": [\"强者为尊，弱肉强食\", \"玄力等级森严，但主角拥有跨级挑战的能力\", \"战斗场面宏大，招式名称华丽中二，环境破坏和旁观者的心理震惊描写\"], \"power_hierarchy\": [\"废柴流\", \"低微玄力\", \"玄力初阶\", \"玄力中阶\", \"玄力高阶\", \"逆天强者\"]}, \"geography\": [{\"id\": \"loc_1\", \"desc\": \"贫困、肮脏的贫民窟，充满了贫苦和绝望\", \"name\": \"下界小城\", \"type\": \"贫民窟\"}, {\"id\": \"loc_2\", \"desc\": \"宏伟、繁华的帝国首都，充满了权力和财富\", \"name\": \"帝国\", \"type\": \"帝国首都\"}, {\"id\": \"loc_3\", \"desc\": \"神圣、肃穆的宗教圣地，充满了神秘和敬畏\", \"name\": \"圣地\", \"type\": \"宗教圣地\"}, {\"id\": \"loc_4\", \"desc\": \"宏伟、神圣的神界领域，充满了神力和奇迹\", \"name\": \"神界\", \"type\": \"神界领域\"}], \"key_items\": [{\"id\": \"item_1\", \"name\": \"天毒珠\", \"type\": \"辅助神器\", \"function\": \"能解百毒、炼丹\", \"owner_id\": \"char_1\"}, {\"id\": \"item_2\", \"name\": \"邪神玄脉\", \"type\": \"核心天赋\", \"function\": \"能容纳所有属性，无限狂暴\", \"owner_id\": \"char_1\"}], \"characters\": [{\"id\": \"char_1\", \"goal\": \"逆天改命，夺取帝国的权力\", \"name\": \"主角\", \"role\": \"PROTAGONIST\", \"skills\": [\"玄力初阶\", \"医术\", \"阵法\", \"炼丹术\"], \"archetype\": \"废柴流少年\", \"background\": \"被家族遗弃，拥有前世记忆和顶级神物\", \"avatar_keywords\": \"热血、逆天、废柴流\", \"personality_tags\": [\"傲慢\", \"冷酷\", \"不屈\"]}, {\"id\": \"char_2\", \"goal\": \"压制主角，夺取帝国的权力\", \"name\": \"傲慢的世家子弟\", \"role\": \"ANTAGONIST\", \"skills\": [\"玄力中阶\", \"战斗术\", \"权谋术\"], \"archetype\": \"傲慢的世家子弟\", \"background\": \"来自权贵世家，拥有强大的玄力和资源\", \"avatar_keywords\": \"傲慢、世家子弟\", \"personality_tags\": [\"傲慢\", \"冷酷\", \"自大\"]}], \"organizations\": [{\"id\": \"org_1\", \"desc\": \"一个追求玄力的宗门，拥有强大的玄力和神器\", \"name\": \"玄门宗\", \"type\": \"宗门\", \"allegiance\": \"Neutral\"}, {\"id\": \"org_2\", \"desc\": \"帝国的军队，拥有强大的战斗力和资源\", \"name\": \"帝国军\", \"type\": \"军队\", \"allegiance\": \"Ally\"}, {\"id\": \"org_3\", \"desc\": \"一个崇拜邪神的邪教，拥有强大的黑暗玄力和神器\", \"name\": \"邪神教\", \"type\": \"邪教\", \"allegiance\": \"Rival\"}], \"consistency_analysis\": \"该世界观设定中，存在逻辑冲突的地方是：主角的废柴流身份与其拥有顶级神物和前世记忆的能力之间的矛盾。优化建议：可以通过添加更多的背景故事和设定来解释主角的过去和能力来源，例如：主角的前世是强者，拥有顶级神物，但在转世时失去了记忆和能力，直到某个事件触发了其记忆和能力的恢复。\"}', 1, '2026-02-01 22:30:49');
INSERT INTO `novelos`.`planner_versions` (`id`, `project_id`, `content_json`, `version_number`, `created_at`) VALUES (2, 1, '{\"core\": {\"theme\": \"热血、逆天\", \"title\": \"逆天邪神\", \"logline\": \"一个身负血海深仇的废柴流主角，拥有前世的记忆和顶级的神物，逆天改命，打破等级森严的力量体系。\", \"currency\": \"灵石\", \"world_rules\": [\"强调等级森严，但主角拥有跨级挑战的能力\", \"战斗场面要宏大，招式名称要华丽中二\", \"环境破坏和旁观者的心理震惊描写是战斗的核心要素\"], \"power_hierarchy\": [\"低微玄力\", \"初级修士\", \"中级修士\", \"高级修士\", \"宗门圣者\"]}, \"geography\": [{\"id\": \"loc_1\", \"desc\": \"一个贫瘠的小城，充满着血海深仇和家族羞辱的气息\", \"name\": \"下界小城\", \"type\": \"小城\"}, {\"id\": \"loc_2\", \"desc\": \"一个强大的帝国，拥有着强大的力量和等级森严的社会结构\", \"name\": \"帝国\", \"type\": \"帝国\"}, {\"id\": \"loc_3\", \"desc\": \"一个充满着神圣和强大的力量的圣地，隐藏着许多秘密和危险\", \"name\": \"圣地\", \"type\": \"圣地\"}], \"key_items\": [{\"id\": \"item_1\", \"name\": \"天毒珠\", \"type\": \"辅助神器\", \"function\": \"能解百毒/炼丹\", \"owner_id\": \"char_1\"}, {\"id\": \"item_2\", \"name\": \"邪神玄脉\", \"type\": \"核心天赋\", \"function\": \"能容纳所有属性，无限狂暴\", \"owner_id\": \"char_1\"}], \"characters\": [{\"id\": \"char_1\", \"goal\": \"逆天改命，打破等级森严的力量体系\", \"name\": \"主角\", \"role\": \"PROTAGONIST\", \"skills\": [\"医术\", \"阵法\", \"炼丹术\"], \"archetype\": \"废柴流主角\", \"background\": \"身负血海深仇，被家族遗弃/羞辱，但拥有前世的记忆和顶级的神物\", \"avatar_keywords\": \"hot-blooded, rebellious, powerful\", \"personality_tags\": [\"热血\", \"逆天\", \"傲慢\"]}, {\"id\": \"char_2\", \"goal\": \"维护自己的地位和权力\", \"name\": \"傲慢的世家子弟\", \"role\": \"ANTAGONIST\", \"skills\": [\"武功\", \"魔法\", \"政治\"], \"archetype\": \"傲慢的世家子弟\", \"background\": \"来自于一个强大的世家，拥有着强大的力量和等级森严的社会结构\", \"avatar_keywords\": \"arrogant, rich, spoiled\", \"personality_tags\": [\"傲慢\", \"自大\", \"蔑视\"]}], \"organizations\": [{\"id\": \"org_1\", \"desc\": \"一个强大的宗门，拥有着强大的力量和等级森严的社会结构\", \"name\": \"宗门\", \"type\": \"宗门\", \"allegiance\": \"Neutral\"}, {\"id\": \"org_2\", \"desc\": \"一个强大的军队，拥有着强大的力量和等级森严的社会结构\", \"name\": \"帝国军队\", \"type\": \"军队\", \"allegiance\": \"Ally\"}], \"consistency_analysis\": \"这个世界观设定中，存在着强调等级森严和主角拥有跨级挑战的能力之间的逻辑冲突。可以通过引入更多的力量体系和规则来解决这个问题。\"}', 2, '2026-02-01 22:53:17');
INSERT INTO `novelos`.`planner_versions` (`id`, `project_id`, `content_json`, `version_number`, `created_at`) VALUES (3, 2, '{\"core\": {\"theme\": \"都市商业帝国\", \"title\": \"都市重生商业帝国\", \"logline\": \"一名商业奇才重生在都市，通过自己的商业帝国将城市的经济生态系统改写，引发了商业巨头们的注意和嫉妒。\", \"currency\": \"元\", \"world_rules\": [\"在都市中，金钱和权力是衡量一个人地位的标准。\", \"商业帝国的规模和影响力决定了都市的经济生态系统。\", \"都市的黑暗势力会暗中影响商业帝国的发展。\"], \"power_hierarchy\": [\"小商贩\", \"中等商人\", \"大商业家\", \"商业巨头\", \"都市霸主\"]}, \"geography\": [{\"id\": \"loc_1\", \"desc\": \"都市的经济心脏，高楼大厦林立，灯光闪烁，人流如潮。\", \"name\": \"都市中心商业区\", \"type\": \"都市中心\"}, {\"id\": \"loc_2\", \"desc\": \"贫民窟的居民生活贫困，环境污染，犯罪率高，但也孕育着都市的潜力。\", \"name\": \"都市郊区贫民窟\", \"type\": \"贫民窟\"}], \"key_items\": [{\"id\": \"item_1\", \"name\": \"商业帝国的股份\", \"type\": \"资产\", \"function\": \"决定商业帝国的发展方向和规模。\", \"owner_id\": \"char_1\"}, {\"id\": \"item_2\", \"name\": \"都市商业秘籍\", \"type\": \"工具\", \"function\": \"掌握都市商业秘籍的人可以更好地掌控都市的经济生态系统。\", \"owner_id\": \"char_2\"}], \"characters\": [{\"id\": \"char_1\", \"goal\": \"建立一个自己的商业帝国，改变都市的经济生态系统。\", \"name\": \"林晨\", \"role\": \"PROTAGONIST\", \"skills\": [\"商业谈判\", \"市场分析\", \"财务管理\"], \"archetype\": \"都市商业奇才\", \"background\": \"林晨曾经是一名成功的商业人，但在一次意外中死亡，重生在都市，决心通过自己的商业帝国改变都市的经济生态系统。\", \"avatar_keywords\": \"young, ambitious, businessman\", \"personality_tags\": [\" Ambitious\", \"Cunning\", \"Charismatic\"]}, {\"id\": \"char_2\", \"goal\": \"帮助林晨建立一个自己的商业帝国，维护都市的经济生态系统。\", \"name\": \"李秘书\", \"role\": \"SUPPORT\", \"skills\": [\"商业策略\", \"市场研究\", \"人脉管理\"], \"archetype\": \"都市商业顾问\", \"background\": \"李秘书是都市商业联合会的秘书，掌握着都市商业秘籍，能够帮助林晨更好地掌控都市的经济生态系统。\", \"avatar_keywords\": \"mysterious, intelligent, secretary\", \"personality_tags\": [\"Mysterious\", \"Intelligent\", \"Loyal\"]}], \"organizations\": [{\"id\": \"org_1\", \"desc\": \"都市商业联合会是都市的商业组织，负责调节都市的经济生态系统，维护商业秩序。\", \"name\": \"都市商业联合会\", \"type\": \"商业组织\", \"allegiance\": \"Neutral\"}, {\"id\": \"org_2\", \"desc\": \"黑社会是都市的暗黑势力，通过非法手段控制都市的经济生态系统，威胁商业帝国的发展。\", \"name\": \"黑社会\", \"type\": \"黑社会\", \"allegiance\": \"Rival\"}], \"consistency_analysis\": \"在这个世界观中，都市的经济生态系统和商业帝国的发展是核心矛盾点。林晨的目标是建立一个自己的商业帝国，改变都市的经济生态系统，而黑社会和都市商业联合会则是他的主要对手。为了避免逻辑冲突，需要确保林晨的商业帝国发展是渐进的，不会突然出现巨大的变化，同时也需要确保黑社会和都市商业联合会的反应是合理的。\"}', 1, '2026-02-01 23:06:03');
INSERT INTO `novelos`.`planner_versions` (`id`, `project_id`, `content_json`, `version_number`, `created_at`) VALUES (4, 2, '{\"core\": {\"theme\": \"都市商战\", \"title\": \"都市霸主\", \"logline\": \"一名重生者，以其前世的商业智慧和都市经验，横扫商场，重塑都市的经济版图。\", \"currency\": \"金钱、人脉、信息\", \"world_rules\": [\"都市的经济系统基于市场需求和供给关系。\", \"都市中的人脉关系和信息网络是商业成功的关键。\", \"都市的发展受限于基础设施和资源的限制。\"], \"power_hierarchy\": [\"初入都市\", \"小商人\", \"中坚企业家\", \"都市商业巨头\", \"都市霸主\"]}, \"geography\": [{\"id\": \"loc_1\", \"desc\": \"这里是都市的经济心脏，高楼林立，商业活动频繁。\", \"name\": \"都市中心商业区\", \"type\": \"都市中心\"}, {\"id\": \"loc_2\", \"desc\": \"这里是都市的贫民窟，条件恶劣，犯罪率高。\", \"name\": \"贫民窟\", \"type\": \"贫民区\"}, {\"id\": \"loc_3\", \"desc\": \"这里是都市的高级住宅区，环境优美，住户富裕。\", \"name\": \"高级住宅区\", \"type\": \"高级住宅\"}], \"key_items\": [{\"id\": \"item_1\", \"name\": \"商业计划书\", \"type\": \"资产\", \"function\": \"该计划书包含了都市商业的所有信息和秘密，是重生者的关键资产。\", \"owner_id\": \"char_1\"}, {\"id\": \"item_2\", \"name\": \"都市商业信息网络\", \"type\": \"信息\", \"function\": \"该信息网络包含了都市中所有的商业信息，是都市商业协会的核心资产。\", \"owner_id\": \"org_1\"}], \"characters\": [{\"id\": \"char_1\", \"goal\": \"成为都市的霸主，重塑都市的经济版图。\", \"name\": \"重生者\", \"role\": \"PROTAGONIST\", \"skills\": [\"商业谈判\", \"市场分析\", \"人脉关系\"], \"archetype\": \"都市商业精英\", \"background\": \"重生者前世是一名成功的商业精英，拥有很强的商业智慧和都市经验。\", \"avatar_keywords\": \"sharp suit, confident smile\", \"personality_tags\": [\"ambitious\", \"calculating\"]}, {\"id\": \"char_2\", \"goal\": \"维护都市商业协会的利益，阻止重生者的崛起。\", \"name\": \"都市商业协会会长\", \"role\": \"SUPPORT\", \"skills\": [\"商业谈判\", \"市场分析\", \"人脉关系\"], \"archetype\": \"都市商业领袖\", \"background\": \"都市商业协会会长是一名有很强影响力的都市商业领袖，拥有很强的商业智慧和都市经验。\", \"avatar_keywords\": \"sophisticated, well-dressed\", \"personality_tags\": [\"charismatic\", \"strategic\"]}], \"organizations\": [{\"id\": \"org_1\", \"desc\": \"都市商业协会是都市中最大的商业组织，拥有很强的影响力和资源。\", \"name\": \"都市商业协会\", \"type\": \"商业组织\", \"allegiance\": \"Neutral\"}, {\"id\": \"org_2\", \"desc\": \"都市黑社会是都市中最大的犯罪组织，控制着都市的地下经济。\", \"name\": \"都市黑社会\", \"type\": \"黑社会\", \"allegiance\": \"Rival\"}], \"consistency_analysis\": \"在这个世界观中，都市的经济系统和人脉关系是商业成功的关键。重生者拥有很强的商业智慧和都市经验，是都市霸主的不二人选。都市商业协会和都市黑社会是都市中最大的商业组织和犯罪组织，拥有很强的影响力和资源。\"}', 2, '2026-02-01 23:21:52');
INSERT INTO `novelos`.`planner_versions` (`id`, `project_id`, `content_json`, `version_number`, `created_at`) VALUES (5, 3, '{\"core\": {\"theme\": \"都市仙幻\", \"title\": \"仙尊归来，重返都市\", \"logline\": \"一名仙尊返回都市，发现自己过去的记忆和身份被抹去，必须重新建立自己的地位和权力。\", \"currency\": \"灵元\", \"world_rules\": [\"仙尊可以通过修炼和实践来恢复记忆和力量。\", \"都市中存在着隐形的仙界势力，影响着人类社会。\", \"仙尊之间存在着隐形的等级系统，决定着他们在都市中的地位和影响力。\"], \"power_hierarchy\": [\"仙界新手\", \"都市仙人\", \"仙尊\", \"仙界长老\", \"仙界霸主\"]}, \"geography\": [{\"id\": \"loc_1\", \"desc\": \"一个充满灵元能量的都市，仙尊和人类共存，拥有着复杂的社会结构和政治斗争。\", \"name\": \"灵元城\", \"type\": \"都市\"}, {\"id\": \"loc_2\", \"desc\": \"一个隐藏在都市中的仙界遗址，拥有着强大的灵元能量和隐形的仙界势力。\", \"name\": \"仙界遗址\", \"type\": \"古遗址\"}], \"key_items\": [{\"id\": \"item_1\", \"name\": \"灵元晶\", \"type\": \"灵元资源\", \"function\": \"恢复仙尊记忆和力量的关键资源。\", \"owner_id\": \"char_1\"}, {\"id\": \"item_2\", \"name\": \"仙界图谱\", \"type\": \"仙界地图\", \"function\": \"记录着仙界遗址和灵元能量分布的隐形地图，决定着仙尊在都市中的地位和影响力。\", \"owner_id\": \"org_1\"}], \"characters\": [{\"id\": \"char_1\", \"goal\": \"恢复自己的记忆和力量，重建自己的地位和影响力在都市中。\", \"name\": \"林羽\", \"role\": \"PROTAGONIST\", \"skills\": [\"灵元操控\", \"仙界法术\", \"都市生存\"], \"archetype\": \"仙尊\", \"background\": \"一名曾经的仙尊，返回都市后发现自己过去的记忆和身份被抹去，必须重新建立自己的地位和权力。\", \"avatar_keywords\": \"Asian, Immortal, Urban\", \"personality_tags\": [\"坚定\", \"果敢\", \"隐忍\"]}, {\"id\": \"char_2\", \"goal\": \"帮助林羽恢复自己的记忆和力量，维护都市仙界秩序和稳定。\", \"name\": \"苏菲\", \"role\": \"SUPPORT\", \"skills\": [\"灵元感知\", \"都市网络\", \"仙界情报\"], \"archetype\": \"都市仙人\", \"background\": \"一个都市仙人，拥有着强大的灵元感知能力和都市网络资源，帮助林羽恢复自己的记忆和力量。\", \"avatar_keywords\": \"Asian, Urban, Mysterious\", \"personality_tags\": [\"温柔\", \"机智\", \"隐秘\"]}], \"organizations\": [{\"id\": \"org_1\", \"desc\": \"一个致力于维护都市仙界秩序和稳定的组织，拥有着强大的灵元能量和隐形的仙界势力。\", \"name\": \"灵元会\", \"type\": \"仙界组织\", \"allegiance\": \"Neutral\"}, {\"id\": \"org_2\", \"desc\": \"一个负责维护都市秩序和稳定的政府机构，对仙界势力保持着警惕和猜疑。\", \"name\": \"都市政府\", \"type\": \"人类组织\", \"allegiance\": \"Neutral\"}], \"consistency_analysis\": \"在这个世界观中，仙尊的记忆和力量恢复需要灵元晶和仙界图谱等资源的支持，都市政府和灵元会等组织对仙界势力的猜疑和警惕也会影响仙尊的发展。\"}', 1, '2026-02-02 01:13:27');
INSERT INTO `novelos`.`planner_versions` (`id`, `project_id`, `content_json`, `version_number`, `created_at`) VALUES (6, 5, '{\"core\": {\"theme\": \"热血、逆天\", \"title\": \"逆天邪神\", \"logline\": \"在一个等级森严的世界中，一个拥有跨级挑战能力的主角，带着“若天压我，劈开这天”的狂傲与不屈，战胜强敌，保护亲友，夺取霸权。\", \"currency\": \"玄石\", \"world_rules\": [\"等级森严，强者尊贵\", \"主角拥有跨级挑战的能力\", \"战斗场面宏大，招式名称华丽中二\"], \"power_hierarchy\": [\"玄力初阶\", \"玄力中阶\", \"玄力高阶\", \"玄力巅峰\", \"神级\"]}, \"geography\": [{\"id\": \"loc_1\", \"desc\": \"一个偏远的小城，主角的出生地，充满了温暖和乡愁的氛围。\", \"name\": \"下界小城\", \"type\": \"小城\"}, {\"id\": \"loc_2\", \"desc\": \"一个强大的帝国，拥有着强大的军事力量和政治影响力，主角的目标之一。\", \"name\": \"帝国\", \"type\": \"帝国\"}, {\"id\": \"loc_3\", \"desc\": \"一个神圣的地方，拥有着强大的灵气和神秘力量，主角的目标之一。\", \"name\": \"圣地\", \"type\": \"圣地\"}, {\"id\": \"loc_4\", \"desc\": \"一个神圣的领域，拥有着强大的神力和无限可能，主角的终极目标。\", \"name\": \"神界\", \"type\": \"神界\"}], \"key_items\": [{\"id\": \"item_1\", \"name\": \"天毒珠\", \"type\": \"辅助神器\", \"function\": \"能够解百毒、炼丹，主角的重要工具。\", \"owner_id\": \"char_1\"}, {\"id\": \"item_2\", \"name\": \"邪神玄脉\", \"type\": \"核心天赋\", \"function\": \"能够容纳所有属性，无限狂暴，主角的核心力量。\", \"owner_id\": \"char_1\"}], \"characters\": [{\"id\": \"char_1\", \"goal\": \"夺取霸权，保护亲友，战胜强敌。\", \"name\": \"主角\", \"role\": \"PROTAGONIST\", \"skills\": [\"玄力\", \"医术\", \"阵法\", \"炼丹术\"], \"archetype\": \"热血战神\", \"background\": \"主角身负血海深仇，因先天缺陷被家族遗弃/羞辱，但他其实拥有前世的记忆或顶级的神物。\", \"avatar_keywords\": \"hot-blooded, proud, strong\", \"personality_tags\": [\"傲慢\", \"不屈\"]}, {\"id\": \"char_2\", \"goal\": \"维持自己的地位和财富，欺压弱小。\", \"name\": \"傲慢的世家子弟\", \"role\": \"ANTAGONIST\", \"skills\": [\"玄力\", \"剑术\"], \"archetype\": \"傲慢世家\", \"background\": \"一个傲慢的世家子弟，拥有着强大的玄力和财富，经常欺压弱小。\", \"avatar_keywords\": \"proud, arrogant, rich\", \"personality_tags\": [\"傲慢\", \"自负\"]}], \"organizations\": [{\"id\": \"org_1\", \"desc\": \"一个强大的宗门，拥有着强大的玄力和神秘力量，主角的目标之一。\", \"name\": \"玄门宗\", \"type\": \"宗门\", \"allegiance\": \"Neutral\"}, {\"id\": \"org_2\", \"desc\": \"一个强大的军队，拥有着强大的军事力量和政治影响力，主角的敌人之一。\", \"name\": \"帝国军\", \"type\": \"军队\", \"allegiance\": \"Rival\"}], \"consistency_analysis\": \"在这个世界观中，主角的力量体系和金手指的设计需要与世界的等级森严和强者尊贵的规则保持一致。同时，主角的背景和目标也需要与世界的设定保持一致。\"}', 1, '2026-02-02 01:36:47');
