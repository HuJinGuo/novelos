import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Project, PlannerVersion, Volume, Chapter, ChapterVersion, WorldData } from '../types';
import client from '../api/client';

export const useProjectStore = defineStore('project', () => {
    const currentProject = ref<Project | null>(null);
    const projects = ref<Project[]>([]);
    const currentPlan = ref<PlannerVersion | null>(null);
    const worldSettings = ref<WorldData | null>(null);
    const currentVolumes = ref<Volume[]>([]);
    const currentChapters = ref<Chapter[]>([]);
    const currentChapterContent = ref<ChapterVersion | null>(null);
    const activeBatchTasks = ref<any[]>([]); // Using any for BatchTask type due to imports
    const projectMemory = ref<any>({ timeline: [], buriedPoints: [], graphNodes: [] });

    // Actions
    async function fetchProjects() {
        const res = await client.get<Project[]>('/projects');
        projects.value = res.data;
        return res.data;
    }

    async function createProject(title: string) {
        const res = await client.post<Project>('/projects', { title });
        currentProject.value = res.data;
        await fetchProjects();
        return res.data;
    }

    function applyPlanData(plan: any) {
        if (plan) {
            // Handle World Bible Format
            if (plan.core || plan.characters) {
                worldSettings.value = {
                    core: {
                        title: plan.core?.title || '',
                        theme: plan.core?.theme || '',
                        logline: plan.core?.logline || '',
                        world_rules: plan.core?.world_rules || [],
                        power_hierarchy: plan.core?.power_hierarchy || [],
                        currency: plan.core?.currency || ''
                    },
                    geography: plan.geography || [],
                    organizations: plan.organizations || [],
                    key_items: plan.key_items || [],
                    characters: plan.characters || [],
                    consistency_analysis: plan.consistency_analysis || ''
                };
            }

            // Handle Outline Format (Legacy or Hybrid)
            if (plan.outline) {
                currentVolumes.value = plan.outline.map((v: any, idx: number) => ({
                    id: Date.now() + idx,
                    projectId: currentProject.value!.id,
                    title: v.title,
                    orderIdx: idx + 1,
                    chapters: v.chapters?.map((c: any, cIdx: number) => ({
                        id: Date.now() + 1000 + cIdx + (idx * 100),
                        volumeId: Date.now() + idx,
                        title: c.title,
                        status: 'DRAFT',
                        orderIdx: cIdx + 1,
                        events: [],
                        curve: []
                    })) || []
                }));
            }
        }
    }

    async function selectProject(id: number) {
        console.log('[Store] selectProject 开始加载项目:', id);
        const res = await client.get<Project>(`/projects/${id}`);
        currentProject.value = res.data;
        console.log('[Store] 项目数据:', res.data);

        // 重置状态,确保数据干净
        currentPlan.value = null;
        currentVolumes.value = [];
        worldSettings.value = null;

        // 从数据库加载最新的世界观数据
        // 后端逻辑:
        // 1. 如果项目有确认的计划版本(currentPlannerVersionId),加载该版本
        // 2. 否则,加载该项目最新的草稿版本(按创建时间降序)
        if (res.data.currentPlanContent) {
            console.log('[Store] 找到 currentPlanContent, 长度:', res.data.currentPlanContent.length);
            let plan: any = null;
            try {
                plan = JSON.parse(res.data.currentPlanContent);
                console.log('[Store] JSON 解析成功:', plan);
            } catch (e) {
                console.warn("[Store] 直接 JSON 解析失败,尝试恢复...", e);
                // 尝试提取被包裹在文本中的 JSON
                const match = res.data.currentPlanContent.match(/\{[\s\S]*\}/);
                if (match) {
                    try {
                        plan = JSON.parse(match[0]);
                        console.log('[Store] 恢复成功:', plan);
                    } catch (e2) {
                        console.error("[Store] 恢复失败", e2);
                    }
                }
            }

            if (plan) {
                // 处理可能存在的 raw_content 包装
                if (plan.raw_content) {
                    console.log('[Store] 检测到 raw_content 包装');
                    const match = plan.raw_content.match(/\{[\s\S]*\}/);
                    if (match) {
                        try {
                            plan = JSON.parse(match[0]);
                            console.log('[Store] raw_content 解包成功');
                        } catch (e3) {
                            console.error('[Store] raw_content 解包失败', e3);
                        }
                    }
                }
                // 应用世界观数据到 store
                console.log('[Store] 调用 applyPlanData');
                applyPlanData(plan);
                console.log('[Store] worldSettings 已设置:', worldSettings.value);
            } else {
                console.log('[Store] plan 为空，无法应用数据');
            }
        } else {
            console.log('[Store] 项目没有 currentPlanContent');
        }
    }

    // 生成世界观 (新方法)
    async function generateWorld(idea: string) {
        if (!currentProject.value) return;
        const res = await client.post<PlannerVersion>(`/projects/${currentProject.value.id}/plan/generate-world`, { idea });
        currentPlan.value = res.data;

        try {
            let plan: any = (res.data as any).content;

            if (!plan && res.data.contentJson) {
                try {
                    const parsed = JSON.parse(res.data.contentJson);
                    plan = parsed;
                    if (parsed.raw_content) {
                        const match = parsed.raw_content.match(/\{[\s\S]*\}/);
                        if (match) {
                            plan = JSON.parse(match[0]);
                        }
                    }
                } catch (jsonErr) {
                    console.error("解析世界观 JSON 失败", jsonErr);
                }
            }

            applyPlanData(plan);
        } catch (e) {
            console.error("处理世界观数据失败", e);
        }
        return res.data;
    }

    // 生成章节大纲 (新方法)
    async function generateOutline() {
        if (!currentProject.value) return;
        const res = await client.post<PlannerVersion>(`/projects/${currentProject.value.id}/plan/generate-outline`);
        currentPlan.value = res.data;

        try {
            let outline: any = (res.data as any).content;

            if (!outline && res.data.contentJson) {
                try {
                    const parsed = JSON.parse(res.data.contentJson);
                    outline = parsed;
                    if (parsed.raw_content) {
                        const match = parsed.raw_content.match(/\{[\s\S]*\}/);
                        if (match) {
                            outline = JSON.parse(match[0]);
                        }
                    }
                } catch (jsonErr) {
                    console.error("解析大纲 JSON 失败", jsonErr);
                }
            }

            // 应用大纲数据到 volumes
            if (outline && outline.outline) {
                currentVolumes.value = outline.outline.map((v: any, idx: number) => ({
                    id: Date.now() + idx,
                    projectId: currentProject.value!.id,
                    title: v.title,
                    orderIdx: idx + 1,
                    chapters: v.chapters?.map((c: any, cIdx: number) => ({
                        id: Date.now() + 1000 + cIdx + (idx * 100),
                        volumeId: Date.now() + idx,
                        title: c.title,
                        status: 'DRAFT',
                        orderIdx: cIdx + 1,
                        events: c.key_events || [],
                        curve: []
                    })) || []
                }));
            }
        } catch (e) {
            console.error("处理大纲数据失败", e);
        }
        return res.data;
    }

    // 向后兼容方法,默认调用 generateWorld
    async function generatePlan(idea: string) {
        return generateWorld(idea);
    }

    async function saveStructure(volumes: Volume[]) {
        if (!currentProject.value) return;
        // Convert UI Volumes to Backend DTO structure
        const payload = volumes.map(v => ({
            title: v.title,
            chapters: (v as any).chapters.map((c: any) => ({
                title: c.title
            }))
        }));
        await client.post(`/projects/${currentProject.value.id}/structure`, payload);
    }

    async function confirmPlan(versionId: number) {
        if (!currentProject.value) return;
        await client.post(`/projects/${currentProject.value.id}/plan/confirm`, { versionId });
        await selectProject(currentProject.value.id);
    }

    async function startWriting() {
        if (!currentProject.value) return;
        await client.post(`/projects/${currentProject.value.id}/start`);
        await selectProject(currentProject.value.id);
    }

    // Chapter Logic
    async function createChapter(volumeId: number, title: string, orderIdx: number) {
        const res = await client.post<Chapter>('/chapters', { volumeId, title, orderIdx });
        return res.data;
    }

    async function generateChapterContent(chapterId: number) {
        const res = await client.post<ChapterVersion>(`/chapters/${chapterId}/generate`);
        currentChapterContent.value = res.data;
        return res.data;
    }

    async function approveChapter(chapterId: number) {
        await client.post(`/chapters/${chapterId}/approve`);
    }

    async function rejectChapter(chapterId: number) {
        await client.post(`/chapters/${chapterId}/reject`);
    }

    return {
        currentProject,
        projects,
        currentPlan,
        currentVolumes,
        currentChapters,
        currentChapterContent,
        activeBatchTasks,
        projectMemory,
        worldSettings,
        fetchProjects,
        createProject,
        selectProject,
        generateWorld,
        generateOutline,
        generatePlan,
        saveStructure,
        confirmPlan,
        startWriting,
        createChapter,
        generateChapterContent,
        approveChapter,
        rejectChapter
    };
});
