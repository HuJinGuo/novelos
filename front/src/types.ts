export enum ViewState {
    HOME = 'HOME',
    RUNNING = 'RUNNING',
    WORLD = 'WORLD',
    OUTLINE = 'OUTLINE',
    WRITING = 'WRITING',
    REVIEW = 'REVIEW',
    MEMORY = 'MEMORY',
    FINISH = 'FINISH'
}

export enum RunningScenario {
    WORLD_GEN = 'WORLD_GEN',
    OUTLINE_GEN = 'OUTLINE_GEN',
    CHAPTER_GEN = 'CHAPTER_GEN',
    BATCH_GEN = 'BATCH_GEN'
}

// --- Backend Aligned Types ---

export interface Character {
    id: string;
    name: string;
    role: string;
    avatar_keywords: string;
    archetype: string;
    personality_tags: string[];
    skills: string[];
    background: string;
    goal: string;
}

export interface Location {
    id: string;
    name: string;
    type: string;
    desc: string;
}

export interface Organization {
    id: string;
    name: string;
    type: string;
    allegiance: string;
    desc: string;
}

export interface KeyItem {
    id: string;
    name: string;
    type: string;
    owner_id: string;
    function: string;
}

export interface CoreSettings {
    title: string;
    theme: string;
    logline: string;
    world_rules: string[];
    power_hierarchy: string[];
    currency: string;
}

export interface WorldData {
    core: CoreSettings;
    geography: Location[];
    organizations: Organization[];
    key_items: KeyItem[];
    characters: Character[];
    consistency_analysis: string;
}

export interface Project {
    id: number;
    title: string;
    status: 'INIT' | 'PLANNED' | 'WRITING' | 'EDITING' | 'FINAL_REVIEW' | 'DONE';
    currentPlannerVersionId: number | null;
    currentPlanContent?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface ApiSource {
    id?: number;
    provider: string; // 'openai', 'ollama'
    baseUrl: string;
    modelName: string;
    apiKey: string;
    enabled: boolean;
    weight: number;
}

export interface AiRole {
    id?: number;
    roleType: 'PLANNER' | 'WRITER' | 'EDITOR';
    apiSourceId: number;
    systemPrompt: string;
    temperature: number;
    configJson?: string;
}

export interface PlannerVersion {
    id: number;
    projectId: number;
    contentJson: string; // JSON string
    versionNumber: number;
    createdAt: string;
}

export interface Volume {
    id: number;
    projectId: number;
    title: string;
    orderIdx: number;
    chapters?: Chapter[];
}

export interface Chapter {
    id: number;
    volumeId: number;
    title: string;
    status: 'DRAFT' | 'REVIEWING' | 'APPROVED' | 'REJECTED' | 'pending' | 'drafting' | 'review_pending' | 'completed';
    currentVersionId: number | null;
    orderIdx: number;
    // UI Helpers
    events?: string[];
    curve?: any[]; // ChartPoint[]
    wordCount?: number;
    content?: string;
    aiReview?: {
        score: number;
        summary: string;
        issues: string[];
    };
}

export interface ChapterVersion {
    id: number;
    chapterId: number;
    content: string;
    summary: string;
    versionNumber: number;
    plannerVersionId: number;
    createdAt: string;
}

// --- UI / Logic Types ---

export interface ChartPoint {
    name: string;
    value: number;
}

export interface BatchTask {
    chapterId: number | string;
    title: string;
    status: 'WAITING' | 'GENERATING' | 'DONE';
}

export interface TimelineEvent {
    id: string;
    chapterId: number | string;
    title: string;
    summary: string;
    timestamp: string;
}

export interface BuriedPoint {
    id: string;
    chapterId: number | string;
    content: string;
    status: 'UNRESOLVED' | 'RESOLVED';
    importance: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface ProjectMemory {
    timeline: TimelineEvent[];
    buriedPoints: BuriedPoint[];
    graphNodes: any[];
}

// Deprecated
export interface CustomMemory extends ProjectMemory { }
