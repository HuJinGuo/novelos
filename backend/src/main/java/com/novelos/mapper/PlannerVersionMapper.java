package com.novelos.mapper;

import com.novelos.entity.PlannerVersion;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface PlannerVersionMapper {
    @Insert("INSERT INTO planner_versions (project_id, content_json, version_number, created_at) VALUES (#{projectId}, #{contentJson}, #{versionNumber}, NOW())")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(PlannerVersion version);

    @Select("SELECT * FROM planner_versions WHERE project_id = #{projectId} ORDER BY created_at DESC, version_number DESC")
    List<PlannerVersion> selectByProjectId(Long projectId);

    @Select("SELECT * FROM planner_versions WHERE id = #{id}")
    PlannerVersion selectById(Long id);

    @Select("SELECT COALESCE(MAX(version_number), 0) FROM planner_versions WHERE project_id = #{projectId}")
    int getMaxVersion(Long projectId);
}
