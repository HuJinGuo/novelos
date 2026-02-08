package com.novelos.mapper;

import com.novelos.entity.Project;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface ProjectMapper {
    @Insert("INSERT INTO projects (id, title, status, created_at, updated_at) VALUES (#{id}, #{title}, #{status}, NOW(), NOW())")
    int insert(Project project);

    @Update("UPDATE projects SET status=#{status}, current_world_setting_id=#{currentWorldVersionId}, updated_at=NOW() WHERE id=#{id}")
    int update(Project project);

    @Select("SELECT * FROM projects WHERE id = #{id}")
    Project selectById(Long id);

    @Select("SELECT * FROM projects ORDER BY updated_at DESC")
    List<Project> selectAll();
}
