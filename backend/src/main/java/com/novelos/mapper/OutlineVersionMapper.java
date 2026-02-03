package com.novelos.mapper;

import com.novelos.entity.OutlineVersion;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface OutlineVersionMapper {

    @Select("SELECT * FROM outline_versions WHERE id = #{id}")
    OutlineVersion selectById(Long id);

    @Select("SELECT * FROM outline_versions WHERE project_id = #{projectId} ORDER BY created_at DESC, version_number DESC")
    List<OutlineVersion> selectByProjectId(Long projectId);

    @Select("SELECT COALESCE(MAX(version_number), 0) FROM outline_versions WHERE project_id = #{projectId}")
    int getMaxVersion(Long projectId);

    @Insert("INSERT INTO outline_versions (project_id, world_version_id, overall_arc, climax_info, version_number) " +
            "VALUES (#{projectId}, #{worldVersionId}, #{overallArc}, #{climaxInfo}, #{versionNumber})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    void insert(OutlineVersion outlineVersion);

    @Update("UPDATE outline_versions SET overall_arc = #{overallArc}, climax_info = #{climaxInfo} WHERE id = #{id}")
    void update(OutlineVersion outlineVersion);

    @Delete("DELETE FROM outline_versions WHERE id = #{id}")
    void deleteById(Long id);
}
