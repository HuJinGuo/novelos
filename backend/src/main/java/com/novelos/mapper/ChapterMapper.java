package com.novelos.mapper;

import com.novelos.entity.Chapter;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface ChapterMapper {
        @Insert("INSERT INTO chapters (id, volume_id, title, status, current_version_id, order_idx, summary, events, character_ids, location_ids, emotional_curve, foreshadowing, word_count) VALUES (#{id}, #{volumeId}, #{title}, #{status}, #{currentVersionId}, #{orderIdx}, #{summary}, #{events}, #{characterIds}, #{locationIds}, #{emotionalCurve}, #{foreshadowing}, #{wordCount})")
        int insert(Chapter chapter);

        @Update("UPDATE chapters SET title=#{title}, status=#{status}, current_version_id=#{currentVersionId}, summary=#{summary}, events=#{events}, character_ids=#{characterIds}, location_ids=#{locationIds}, emotional_curve=#{emotionalCurve}, foreshadowing=#{foreshadowing}, word_count=#{wordCount} WHERE id=#{id}")
        int update(Chapter chapter);

        @Select("SELECT * FROM chapters WHERE volume_id = #{volumeId} ORDER BY order_idx ASC")
        List<Chapter> selectByVolumeId(Long volumeId);

        @Select("SELECT * FROM chapters WHERE id = #{id}")
        Chapter selectById(Long id);

        @Delete("DELETE FROM chapters WHERE volume_id = #{volumeId}")
        int deleteByVolumeId(Long volumeId);
}
