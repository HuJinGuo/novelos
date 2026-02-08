package com.novelos.mapper;

import com.novelos.entity.WorldSetting;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface WorldSettingMapper {
    @Insert("INSERT INTO world_settings (id, project_id, version_number, title, theme_tags, one_sentence_pitch, world_truth, power_system, atmosphere, geography, forces, key_objects, characters, plot_engine, consistency_analysis, is_confirmed) "
            +
            "VALUES (#{id}, #{projectId}, #{versionNumber}, #{title}, #{themeTags}, #{oneSentencePitch}, #{worldTruth}, #{powerSystem}, #{atmosphere}, #{geography}, #{forces}, #{keyObjects}, #{characters}, #{plotEngine}, #{consistencyAnalysis}, #{isConfirmed})")
    int insert(WorldSetting ws);

    @Select("SELECT * FROM world_settings WHERE id = #{id}")
    @Results({
            @Result(property = "id", column = "id"),
            @Result(property = "projectId", column = "project_id"),
            @Result(property = "versionNumber", column = "version_number"),
            @Result(property = "title", column = "title"),
            @Result(property = "themeTags", column = "theme_tags"),
            @Result(property = "oneSentencePitch", column = "one_sentence_pitch"),
            @Result(property = "worldTruth", column = "world_truth"),
            @Result(property = "powerSystem", column = "power_system"),
            @Result(property = "atmosphere", column = "atmosphere"),
            @Result(property = "geography", column = "geography"),
            @Result(property = "forces", column = "forces"),
            @Result(property = "keyObjects", column = "key_objects"),
            @Result(property = "characters", column = "characters"),
            @Result(property = "plotEngine", column = "plot_engine"),
            @Result(property = "consistencyAnalysis", column = "consistency_analysis"),
            @Result(property = "isConfirmed", column = "is_confirmed"),
            @Result(property = "createdAt", column = "created_at")
    })
    WorldSetting selectById(Long id);

    @Select("SELECT * FROM world_settings WHERE project_id = #{projectId} ORDER BY version_number DESC")
    @Results({
            @Result(property = "id", column = "id"),
            @Result(property = "projectId", column = "project_id"),
            @Result(property = "versionNumber", column = "version_number"),
            @Result(property = "title", column = "title"),
            @Result(property = "themeTags", column = "theme_tags"),
            @Result(property = "oneSentencePitch", column = "one_sentence_pitch"),
            @Result(property = "worldTruth", column = "world_truth"),
            @Result(property = "powerSystem", column = "power_system"),
            @Result(property = "atmosphere", column = "atmosphere"),
            @Result(property = "geography", column = "geography"),
            @Result(property = "forces", column = "forces"),
            @Result(property = "keyObjects", column = "key_objects"),
            @Result(property = "characters", column = "characters"),
            @Result(property = "plotEngine", column = "plot_engine"),
            @Result(property = "consistencyAnalysis", column = "consistency_analysis"),
            @Result(property = "isConfirmed", column = "is_confirmed"),
            @Result(property = "createdAt", column = "created_at")
    })
    List<WorldSetting> selectByProjectId(Long projectId);

    @Select("SELECT MAX(version_number) FROM world_settings WHERE project_id = #{projectId}")
    Integer getMaxVersion(Long projectId);

    @Update("UPDATE world_settings SET is_confirmed = #{confirmed} WHERE id = #{id}")
    void updateConfirmed(@Param("id") Long id, @Param("confirmed") Boolean confirmed);
}
