package com.novelos.mapper;

import com.novelos.entity.Volume;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface VolumeMapper {
    @Insert("INSERT INTO volumes (id, project_id, title, order_idx) VALUES (#{id}, #{projectId}, #{title}, #{orderIdx})")
    int insert(Volume volume);

    @Select("SELECT * FROM volumes WHERE project_id = #{projectId} ORDER BY order_idx ASC")
    List<Volume> selectByProjectId(Long projectId);

    @Delete("DELETE FROM volumes WHERE project_id = #{projectId}")
    int deleteByProjectId(Long projectId);
}
