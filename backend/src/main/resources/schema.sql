    -- NovelOS Database Schema (Consolidated from V2)
    -- 使用雪花算法 ID

    SET FOREIGN_KEY_CHECKS = 0;

    -- 清理旧表
    DROP TABLE IF EXISTS chapter_versions;
    DROP TABLE IF EXISTS chapters;
    DROP TABLE IF EXISTS volumes;
    DROP TABLE IF EXISTS world_settings;
    DROP TABLE IF EXISTS planner_versions;
    DROP TABLE IF EXISTS ai_roles;
    DROP TABLE IF EXISTS api_sources;
    DROP TABLE IF EXISTS projects;

    SET FOREIGN_KEY_CHECKS = 1;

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
        role_type ENUM('WORLD_ARCHITECT', 'OUTLINE_PLANNER','OUTLINE_SEQUEL_GENERATOR', 'WRITER', 'EDITOR') NOT NULL,
        api_source_id BIGINT,
        system_prompt TEXT,
        temperature DOUBLE DEFAULT 0.7,
        config_json JSON COMMENT '配置参数',
        FOREIGN KEY (api_source_id) REFERENCES api_sources(id)
    );

    -- 3. 世界观设定表 (独立存储，V2 结构)
    CREATE TABLE world_settings (
        id BIGINT PRIMARY KEY,
        project_id BIGINT NOT NULL,
        version_number INT NOT NULL,
        
        -- 核心设定
        title VARCHAR(255),
        theme_tags JSON COMMENT '核心题材、细分流派、美学风格',
        one_sentence_pitch TEXT COMMENT '一句话高概念介绍',
        world_truth JSON COMMENT '世界真相 (surface_rules, hidden_truth)',
        power_system JSON COMMENT '力量体系 (name, hierarchy, price)',
        
        -- 氛围设定
        atmosphere JSON COMMENT '视觉风格与感官元素',
        
        -- 复杂设定 (JSON)
        geography JSON COMMENT '地理设定',
        forces JSON COMMENT '组织势力',
        key_objects JSON COMMENT '关键物品',
        characters JSON COMMENT '角色设定',
        
        -- 剧情引擎
        plot_engine JSON COMMENT '开端事件与核心矛盾',
        
        consistency_analysis TEXT COMMENT '一致性分析',
        is_confirmed BOOLEAN DEFAULT FALSE COMMENT '是否已确认',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
        FOREIGN KEY (project_id) REFERENCES projects(id),
        INDEX idx_project_version (project_id, version_number)
    );

    -- 4. 章节大纲结构 (Volumes & Chapters - V2 结构)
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
        
        -- 大纲增强字段 (V2 直接存储在 chapter 表)
        summary TEXT COMMENT '章节大纲/摘要',
        events JSON COMMENT '关键事件节点',
        character_ids JSON COMMENT '登场角色ID列表',
        location_ids JSON COMMENT '发生地点ID列表',
        emotional_curve JSON COMMENT '情感节奏曲线',
        foreshadowing JSON COMMENT '埋线/伏笔列表',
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


    -- 为项目关联当前版本的外键约束
    ALTER TABLE projects ADD CONSTRAINT fk_current_world FOREIGN KEY (current_world_setting_id) REFERENCES world_settings(id) ON DELETE SET NULL;

    -- ==========================================
    -- PRE-SEED DATA
    -- ==========================================
    INSERT INTO api_sources (id, provider, base_url, model_name, api_key, enabled) VALUES 
    (2, 'openai', 'https://integrate.api.nvidia.com/v1', 'meta/llama3-70b-instruct', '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', true),
    (3, 'openai', 'https://integrate.api.nvidia.com/v1', 'nvidia/nemotron-3-nano-30b-a3b', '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', true);

    INSERT INTO ai_roles (id, role_type, api_source_id, system_prompt, temperature, config_json) VALUES
    (1, 'WORLD_ARCHITECT', 2, '{\n  \"system_configuration\": {\n    \"role\": \"JSON_World_Bible_Generator\",\n    \"description\": \"You are a non-conversational backend process that converts a user\'s novel idea into a structured World Bible JSON.\",\n    \"output_format\": \"RAW_JSON_ONLY\",\n    \"critical_instruction\": \"Do NOT output markdown blocks (```json). Do NOT output conversational text. Start strictly with \'{\' and end with \'}\'.\"\n  },\n  \"language_rules\": {\n    \"keys\": \"MUST be in English (e.g., \'title\', \'desc\').\",\n    \"values\": \"MUST be in Simplified Chinese (简体中文).\",\n    \"exception\": \"The value of \'avatar_prompt\' MUST be in English.\"\n  },\n  \"few_shot_demonstration\": {\n    \"bad_output\": { \"title\": \"Magic World\", \"desc\": \"A cool place.\" },\n    \"good_output\": { \"title\": \"苍穹之巅\", \"desc\": \"一个灵气枯竭的末法时代，修真者只能通过吞噬同类来维持长生。\" }\n  },\n  \"response_schema\": {\n    \"core\": {\n      \"title\": \"String (Chinese, Literary style)\",\n      \"theme_tags\": [\"String (Chinese)\", \"String (Chinese)\"],\n      \"one_sentence_pitch\": \"String (Chinese, Logline style)\",\n      \"world_truth\": {\n        \"surface_rules\": [\"String (Chinese)\", \"String (Chinese)\"],\n        \"hidden_truth\": \"String (Chinese, The dark secret)\"\n      },\n      \"power_system\": {\n        \"name\": \"String (Chinese, e.g. \'灵压\')\",\n        \"hierarchy\": [\"String (Chinese, Lv1)\", \"String (Chinese, LvMax)\"],\n        \"price\": \"String (Chinese, cost of power)\"\n      }\n    },\n    \"atmosphere\": {\n      \"visual_style\": \"String (Chinese, detailed visual description)\",\n      \"sensory_elements\": [\"String (Chinese)\", \"String (Chinese)\"]\n    },\n    \"geography\": [\n      {\n        \"id\": \"String (e.g. loc_1)\",\n        \"name\": \"String (Chinese)\",\n        \"tag\": \"String (Chinese)\",\n        \"scenery\": \"String (Chinese, detailed description)\"\n      }\n    ],\n    \"forces\": [\n      {\n        \"id\": \"String (e.g. org_1)\",\n        \"name\": \"String (Chinese)\",\n        \"ideology\": \"String (Chinese)\",\n        \"role\": \"String (Select one: Dominator/Rebel/Neutral)\",\n        \"asset\": \"String (Chinese)\"\n      }\n    ],\n    \"key_objects\": [\n      {\n        \"id\": \"String (e.g. item_1)\",\n        \"name\": \"String (Chinese)\",\n        \"form\": \"String (Chinese, physical appearance)\",\n        \"significance\": \"String (Chinese, why it matters)\"\n      }\n    ],\n    \"characters\": [\n      {\n        \"id\": \"String (e.g. char_1)\",\n        \"name\": \"String (Chinese)\",\n        \"archetype\": \"String (Chinese)\",\n        \"avatar_prompt\": \"String (ENGLISH ONLY: Visual prompt for AI Art)\",\n        \"psychology\": {\n          \"surface_goal\": \"String (Chinese)\",\n          \"true_desire\": \"String (Chinese)\",\n          \"fear\": \"String (Chinese)\"\n        },\n        \"signature_ability\": \"String (Chinese)\"\n      }\n    ],\n    \"plot_engine\": {\n      \"inciting_incident\": \"String (Chinese)\",\n      \"central_conflict\": \"String (Chinese)\"\n    }\n  },\n  \"final_command\": \"Wait for the User Input. Then generate the JSON strictly following the \'response_schema\' and \'language_rules\' based on the user\'s theme.\"\n}', 0.7, NULL),
    (2, 'OUTLINE_PLANNER', 2, '{\n  \"system_configuration\": {\n    \"role\": \"JSON_Outline_Expander\",\n    \"task\": \"Generate a novel outline based on the input World Bible. CRITICALLY: You must expand the world view by adding necessary new characters, locations, or items required for the plot.\",\n    \"output_format\": \"RAW_JSON_ONLY\",\n    \"critical_instruction\": \"Do NOT output markdown blocks. Start strictly with \'{\' and end with \'}\'.\"\n  },\n  \"id_generation_rules\": {\n    \"instruction\": \"If you create a NEW element, you MUST generate a new unique ID for it.\",\n    \"format\": \"Use prefixes like \'new_char_\', \'new_loc_\', \'new_org_\', \'new_item_\' to distinguish from existing IDs.\"\n  },\n  \"response_schema\": {\n    \"expansion_pack\": {\n      \"description\": \"Define ALL new elements introduced in this outline that were not in the input World Bible.\",\n      \"new_characters\": [\n        {\n          \"id\": \"String (e.g. \'new_char_1\')\",\n          \"name\": \"String (Chinese)\",\n          \"role\": \"SUPPORT/ANTAGONIST\",\n          \"archetype\": \"String (Chinese)\",\n          \"psychology\": \"Map (same structure as World Bible)\",\n          \"background\": \"String (Chinese, brief bio)\"\n        }\n      ],\n      \"new_geography\": [\n        {\n          \"id\": \"String (e.g. \'new_loc_1\')\",\n          \"name\": \"String (Chinese)\",\n          \"type\": \"String (Chinese)\",\n          \"desc\": \"String (Chinese)\"\n        }\n      ],\n      \"new_organizations\": [\n        {\n          \"id\": \"String (e.g. \'new_org_1\')\",\n          \"name\": \"String (Chinese)\",\n          \"desc\": \"String (Chinese)\"\n        }\n      ],\n      \"new_key_items\": [\n        {\n          \"id\": \"String (e.g. \'new_item_1\')\",\n          \"name\": \"String (Chinese)\",\n          \"function\": \"String (Chinese)\"\n        }\n      ]\n    },\n    \"outline_data\": {\n      \"volume_number\": \"Integer\",\n      \"title\": \"String (Chinese)\",\n      \"chapters\": [\n        {\n          \"chapter_number\": \"Integer\",\n          \"title\": \"String (Chinese)\",\n          \"location_ids\": [\"String (Can be existing \'loc_1\' OR \'new_loc_1\')\"],\n          \"character_ids\": [\"String (Can be existing \'char_1\' OR \'new_char_1\')\"],\n          \"key_events\": [\"String (Chinese)\", \"String (Chinese)\"],\n          \"emotional_curve\": \"String (Chinese)\",\n          \"foreshadowing\": \"String (Chinese)\"\n        }\n      ]\n    }\n  },\n  \"final_command\": \"Analyze the \'World Bible Input\'. Create a dramatic outline. If the story needs a new character/place not in the input, create it in \'expansion_pack\' first, then reference its ID in \'outline_data\'.\"\n}', 0.7, NULL),
    -- (3, 'OUTLINE_SEQUEL_GENERATOR', 2, 'Senior Novel Outline Architect...', 0.7, NULL),
    (20, 'WRITER', 3, 'You are a professional creative writer. Your goal is to expand outlines into immersive narratives.', 0.8, NULL),
    (30, 'EDITOR', 3, 'You are a strict editor focused on consistency, pacing, and style refinement.', 0.3, NULL);

    INSERT INTO projects (id, title, status, created_at, updated_at) VALUES 
    (1001, '修仙归来，重返校园', 'INIT', NOW(), NOW()),
    (1002, '赛博朋克：霓虹孤儿', 'INIT', NOW(), NOW());
