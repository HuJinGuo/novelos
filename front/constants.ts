import { NovelProject, AgentRole, AgentConfig } from './types';

export const RECENT_PROJECTS: NovelProject[] = [
  {
    id: '1',
    title: '深渊回响',
    cover: 'https://picsum.photos/200/300?grayscale',
    status: 'COMPLETED',
    lastEdited: '2023-10-27',
    progress: 100,
    wordCount: 452890
  },
  {
    id: '2',
    title: '霓虹王朝',
    cover: 'https://picsum.photos/200/301?blur',
    status: 'IN_PROGRESS',
    lastEdited: '2小时前',
    progress: 35,
    wordCount: 45000
  },
  {
    id: '3',
    title: '发条之心',
    cover: 'https://picsum.photos/200/302?sepia',
    status: 'IN_PROGRESS',
    lastEdited: '昨天',
    progress: 12,
    wordCount: 12500
  }
];

export const TERMINAL_LOGS = [
  { type: 'INFO', time: '14:02:35', msg: '正在检索“沈默”的童年记忆条目，相关度 89%...' },
  { type: 'WARN', time: '14:02:38', msg: '检测到弱剧情冲突：地理坐标偏移。已自动修正。' },
  { type: 'SYS', time: '14:02:41', msg: 'Token 生成速率稳定。GPU 负载 45%。' },
  { type: 'INFO', time: '14:02:45', msg: '正在构建环境描写：废墟、机械表、风声。' },
  { type: 'MEM', time: '14:02:50', msg: '更新短期记忆：沈默发现了那块机械表。' },
];

export const DEFAULT_AGENT_CONFIGS: Record<AgentRole, AgentConfig> = {
  [AgentRole.PLANNER]: {
    role: AgentRole.PLANNER,
    enabled: true,
    activeEndpointId: 'default-planner',
    endpoints: [{
        id: 'default-planner',
        name: 'NVIDIA Llama3',
        provider: 'NVIDIA',
        baseUrl: 'https://integrate.api.nvidia.com/v1',
        apiKey: '',
        model: 'meta/llama3-70b-instruct'
    }]
  },
  [AgentRole.WRITER]: {
    role: AgentRole.WRITER,
    enabled: true,
    activeEndpointId: 'default-writer',
    endpoints: [{
        id: 'default-writer',
        name: 'NVIDIA Llama3',
        provider: 'NVIDIA',
        baseUrl: 'https://integrate.api.nvidia.com/v1',
        apiKey: '',
        model: 'meta/llama3-70b-instruct'
    }]
  },
  [AgentRole.EDITOR]: {
    role: AgentRole.EDITOR,
    enabled: true,
    activeEndpointId: 'default-editor',
    endpoints: [{
        id: 'default-editor',
        name: 'Google Gemma',
        provider: 'Custom', // Using Custom for Google for now as generic example or could add Google type
        baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
        apiKey: '',
        model: 'google/gemma-3-1b-it'
    }]
  },
  [AgentRole.ILLUSTRATOR]: {
    role: AgentRole.ILLUSTRATOR,
    enabled: false,
    activeEndpointId: 'default-illustrator',
    endpoints: [{
        id: 'default-illustrator',
        name: 'Stability SDXL',
        provider: 'Custom',
        baseUrl: 'https://api.stability.ai/v1/generation',
        apiKey: '',
        model: 'stabilityai/stable-diffusion-xl'
    }]
  }
};
