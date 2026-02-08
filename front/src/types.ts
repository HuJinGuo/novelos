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
    archetype: string;
    avatar_prompt: string;
    psychology: {
        surface_goal: string;
        true_desire: string;
        fear: string;
    };
    signature_ability: string;
}

export interface Location {
    id: string;
    name: string;
    tag: string;
    scenery: string;
}

export interface Force {
    id: string;
    name: string;
    ideology: string;
    role: 'Dominator' | 'Rebel' | 'Shadow';
    asset: string;
}

export interface KeyObject {
    id: string;
    name: string;
    form: string;
    significance: string;
}

export interface CoreSettings {
    title: string;
    theme_tags: string[];
    one_sentence_pitch: string;
    world_truth: {
        surface_rules: string[];
        hidden_truth: string;
    };
    power_system: {
        name: string;
        hierarchy: string[];
        price: string;
    };
}

export interface Atmosphere {
    visual_style: string;
    sensory_elements: string[];
}

export interface PlotEngine {
    inciting_incident: string;
    central_conflict: string;
}

export interface WorldData {
    core: CoreSettings;
    atmosphere: Atmosphere;
    geography: Location[];
    forces: Force[];
    key_objects: KeyObject[];
    characters: Character[];
    plot_engine: PlotEngine;
    consistency_analysis: string;
}


export interface Project {
    id: number;
    title: string;
    status: 'INIT' | 'PLANNED' | 'WRITING' | 'EDITING' | 'FINAL_REVIEW' | 'DONE';
    currentWorldVersionId?: number | null;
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
