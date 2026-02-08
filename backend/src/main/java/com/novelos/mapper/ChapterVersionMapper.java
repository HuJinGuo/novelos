package com.novelos.mapper;

import com.novelos.entity.ChapterVersion;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface ChapterVersionMapper {
    @Insert("INSERT INTO chapter_versions (id, chapter_id, content, summary, version_number, created_at) " +
            "VALUES (#{id}, #{chapterId}, #{content}, #{summary}, #{versionNumber}, NOW())")
    int insert(ChapterVersion version);

    @Select("SELECT * FROM chapter_versions WHERE chapter_id = #{chapterId} ORDER BY version_number DESC")
    List<ChapterVersion> selectByChapterId(Long chapterId);

    @Select("SELECT * FROM chapter_versions WHERE id = #{id}")
    ChapterVersion selectById(Long id);

    @Select("SELECT COALESCE(MAX(version_number), 0) FROM chapter_versions WHERE chapter_id = #{chapterId}")
    int getMaxVersion(Long chapterId);
}
