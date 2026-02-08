package com.novelos.mapper;

import com.novelos.entity.ChapterOutline;
import org.apache.ibatis.annotations.*;

@Mapper
public interface ChapterOutlineMapper {

        @Select("SELECT * FROM chapter_outlines WHERE id = #{id}")
        ChapterOutline selectById(Long id);

        @Select("SELECT * FROM chapter_outlines WHERE chapter_id = #{chapterId}")
        ChapterOutline selectByChapterId(Long chapterId);

        @Insert("INSERT INTO chapter_outlines (chapter_id, location_ids, character_ids, key_events, " +
                        "emotional_curve, foreshadowing, character_development) " +
                        "VALUES (#{chapterId}, #{locationIds}, #{characterIds}, #{keyEvents}, " +
                        "#{emotionalCurve}, #{foreshadowing}, #{characterDevelopment})")
        @Options(useGeneratedKeys = true, keyProperty = "id")
        void insert(ChapterOutline chapterOutline);

        @Update("UPDATE chapter_outlines SET location_ids = #{locationIds}, character_ids = #{characterIds}, " +
                        "key_events = #{keyEvents}, emotional_curve = #{emotionalCurve}, " +
                        "foreshadowing = #{foreshadowing}, character_development = #{characterDevelopment} " +
                        "WHERE id = #{id}")
        void update(ChapterOutline chapterOutline);

        @Delete("DELETE FROM chapter_outlines WHERE id = #{id}")
        void deleteById(Long id);

        @Delete("DELETE FROM chapter_outlines WHERE chapter_id = #{chapterId}")
        void deleteByChapterId(Long chapterId);
}
