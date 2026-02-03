package com.novelos.service.serviceUtils;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.stereotype.Service;

@Service
public class WorldEvolutionService {

    private final ObjectMapper mapper = new ObjectMapper();

    /**
     * 核心方法：将 AI 生成的“增量信息”合并到“主世界观”中
     * 
     * @param originalJson 数据库里当前版本的完整 JSON
     * @param newPatchJson AI 从章节中提取的新增设定 (只包含新东西)
     * @return 合并后的新 JSON，用于存入下一版本
     */
    public String mergeWorld(String originalJson, String newPatchJson) throws Exception {
        JsonNode rootNode = mapper.readTree(originalJson);
        JsonNode patchNode = mapper.readTree(newPatchJson);

        // 1. 合并角色 (List Merge)
        if (patchNode.has("new_characters")) {
            ArrayNode originChars = (ArrayNode) rootNode.get("characters");
            ArrayNode newChars = (ArrayNode) patchNode.get("new_characters");
            if (originChars != null) {
                originChars.addAll(newChars); // 直接追加到数组末尾
            }
        }

        // 2. 合并地点 (List Merge)
        if (patchNode.has("new_locations")) {
            ArrayNode originLocs = (ArrayNode) rootNode.get("geography");
            ArrayNode newLocs = (ArrayNode) patchNode.get("new_locations");
            if (originLocs != null) {
                originLocs.addAll(newLocs);
            }
        }

        // 3. 扩展全新字段 (Dynamic Field Expansion)
        // 例如：AI 突然发现这个世界有 "pets" (灵宠)，原 JSON 没有这个 key
        patchNode.fields().forEachRemaining(entry -> {
            String key = entry.getKey();
            // 如果是全新的顶级 Key，直接加进去
            if (!rootNode.has(key) && !key.startsWith("new_")) {
                ((ObjectNode) rootNode).set(key, entry.getValue());
            }
        });

        return mapper.writeValueAsString(rootNode);
    }
}
