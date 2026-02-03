package com.novelos.mapper;

import com.novelos.entity.Chapter;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface ChapterMapper {
    @Insert("INSERT INTO chapters (volume_id, title, status, current_version_id, order_idx) VALUES (#{volumeId}, #{title}, #{status}, #{currentVersionId}, #{orderIdx})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Chapter chapter);

    @Update("UPDATE chapters SET title=#{title}, status=#{status}, current_version_id=#{currentVersionId} WHERE id=#{id}")
    int update(Chapter chapter);

    @Select("SELECT * FROM chapters WHERE volume_id = #{volumeId} ORDER BY order_idx ASC")
    List<Chapter> selectByVolumeId(Long volumeId);

    @Select("SELECT * FROM chapters WHERE id = #{id}")
    Chapter selectById(Long id);
}
