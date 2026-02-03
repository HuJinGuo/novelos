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

export interface NovelProject {
  id: string;
  title: string;
  cover: string;
  status: 'COMPLETED' | 'IN_PROGRESS';
  lastEdited: string;
  progress: number;
  wordCount: number;
}

export enum AgentRole {
  PLANNER = 'PLANNER',
  WRITER = 'WRITER',
  EDITOR = 'EDITOR',
  ILLUSTRATOR = 'ILLUSTRATOR'
}

export type ApiProvider = 'NVIDIA' | 'OpenAI' | 'Aliyun' | 'Custom';

export interface ApiEndpoint {
  id: string;
  name: string;
  provider: ApiProvider;
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface AgentConfig {
  role: AgentRole;
  enabled: boolean;
  activeEndpointId: string | null;
  endpoints: ApiEndpoint[];
}

export interface BatchTask {
  chapterId: string;
  title: string;
  status: 'WAITING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

export interface ChartPoint {
  name: string;
  value: number; // 0-100
}

export interface Chapter {
  id: string;
  title: string;
  wordCount: number;
  status: 'pending' | 'drafting' | 'review_pending' | 'completed';
  events: string[];
  curve: ChartPoint[];
  content?: string;
  aiReview?: {
    score: number;
    issues: string[];
    summary: string;
  };
}

export interface Volume {
  id: string;
  title: string;
  chapters: Chapter[];
}

// --- Memory System Types ---

export interface BuriedPoint {
  id: string;
  chapterId: string; // Origin chapter
  content: string; // The clue/foreshadowing content
  status: 'UNRESOLVED' | 'RESOLVED';
  resolvedInChapterId?: string;
  importance: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface TimelineEvent {
  id: string;
  chapterId: string;
  title: string;
  summary: string;
  timestamp: string; // In-story time
}

export interface ProjectMemory {
  timeline: TimelineEvent[];
  buriedPoints: BuriedPoint[];
  graphNodes: any[]; // For D3 graph
}
