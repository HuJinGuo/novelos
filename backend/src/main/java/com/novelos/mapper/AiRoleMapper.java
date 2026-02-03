package com.novelos.mapper;

import com.novelos.entity.AiRole;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface AiRoleMapper {
    @Insert("INSERT INTO ai_roles (role_type, api_source_id, system_prompt, temperature, config_json) VALUES (#{roleType}, #{apiSourceId}, #{systemPrompt}, #{temperature}, #{configJson})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(AiRole aiRole);

    @Update("UPDATE ai_roles SET api_source_id=#{apiSourceId}, system_prompt=#{systemPrompt}, temperature=#{temperature}, config_json=#{configJson} WHERE id=#{id}")
    int update(AiRole aiRole);

    @Select("SELECT * FROM ai_roles WHERE role_type = #{roleType}")
    AiRole selectByRoleType(String roleType); // Assuming one config per role type for V1

    @Select("SELECT * FROM ai_roles")
    List<AiRole> selectAll();
}
