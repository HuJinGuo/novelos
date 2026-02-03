package com.novelos.mapper;

import com.novelos.entity.Project;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface ProjectMapper {
    @Insert("INSERT INTO projects (title, status, created_at, updated_at) VALUES (#{title}, #{status}, NOW(), NOW())")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Project project);

    @Update("UPDATE projects SET status=#{status}, current_planner_version_id=#{currentPlannerVersionId}, updated_at=NOW() WHERE id=#{id}")
    int update(Project project);

    @Select("SELECT * FROM projects WHERE id = #{id}")
    Project selectById(Long id);

    @Select("SELECT * FROM projects ORDER BY updated_at DESC")
    List<Project> selectAll();
}
