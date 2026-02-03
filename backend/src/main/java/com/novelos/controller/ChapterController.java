package com.novelos.controller;

import com.novelos.entity.Chapter;
import com.novelos.entity.ChapterVersion;
import com.novelos.service.ChapterService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chapters")
@CrossOrigin(origins = "*")
public class ChapterController {

    private final ChapterService chapterService;

    public ChapterController(ChapterService chapterService) {
        this.chapterService = chapterService;
    }

    @PostMapping
    public Chapter create(@RequestBody Map<String, Object> body) {
        Long volumeId = Long.valueOf(body.get("volumeId").toString());
        String title = (String) body.get("title");
        Integer orderIdx = (Integer) body.get("orderIdx");
        return chapterService.createChapter(volumeId, title, orderIdx);
    }

    @PostMapping("/{id}/generate")
    public ChapterVersion generate(@PathVariable Long id) {
        return chapterService.generateContent(id);
    }

    @PostMapping("/{id}/approve")
    public void approve(@PathVariable Long id) {
        chapterService.approveChapter(id);
    }

    @PostMapping("/{id}/reject")
    public void reject(@PathVariable Long id) {
        chapterService.rejectChapter(id);
    }
}
