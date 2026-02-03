package com.novelos.controller;

import com.novelos.entity.ApiSource;
import com.novelos.entity.AiRole;
import com.novelos.mapper.ApiSourceMapper;
import com.novelos.mapper.AiRoleMapper;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/config")
@CrossOrigin(origins = "*")
public class ConfigController {

    private final ApiSourceMapper apiSourceMapper;
    private final AiRoleMapper aiRoleMapper;

    public ConfigController(ApiSourceMapper apiSourceMapper, AiRoleMapper aiRoleMapper) {
        this.apiSourceMapper = apiSourceMapper;
        this.aiRoleMapper = aiRoleMapper;
    }

    @GetMapping("/sources")
    public List<ApiSource> listSources() {
        return apiSourceMapper.selectEnabled();
    }

    @PostMapping("/sources")
    public ApiSource addSource(@RequestBody ApiSource source) {
        apiSourceMapper.insert(source);
        return source; // ID is populated
    }

    @DeleteMapping("/sources/{id}")
    public void deleteSource(@PathVariable Long id) {
        apiSourceMapper.deleteById(id);
    }

    @GetMapping("/roles")
    public List<AiRole> listRoles() {
        return aiRoleMapper.selectAll();
    }

    @PutMapping("/roles")
    public AiRole updateRole(@RequestBody AiRole role) {
        aiRoleMapper.update(role);
        return role;
    }
}
