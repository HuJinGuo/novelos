package com.novelos.mapper;

import com.novelos.entity.ApiSource;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface ApiSourceMapper {
    @Insert("INSERT INTO api_sources (provider, base_url, model_name, api_key, enabled, weight) VALUES (#{provider}, #{baseUrl}, #{modelName}, #{apiKey}, #{enabled}, #{weight})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(ApiSource apiSource);

    @Update("UPDATE api_sources SET provider=#{provider}, base_url=#{baseUrl}, model_name=#{modelName}, api_key=#{apiKey}, enabled=#{enabled}, weight=#{weight} WHERE id=#{id}")
    int update(ApiSource apiSource);

    @Select("SELECT * FROM api_sources WHERE enabled = true ORDER BY weight DESC")
    List<ApiSource> selectEnabled();

    @Select("SELECT * FROM api_sources WHERE id = #{id}")
    ApiSource selectById(Long id);

    @Delete("DELETE FROM api_sources WHERE id = #{id}")
    int deleteById(Long id);
}
