<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ViewState, RunningScenario, type BatchTask, type Volume, type Chapter } from '../src/types';
import * as d3 from 'd3';

const props = defineProps<{
  volumes: Volume[];
  activeChapterId: number | string;
}>();

const emit = defineEmits<{
  (e: 'changeView', view: ViewState, scenario?: RunningScenario, extra?: any): void;
  (e: 'back'): void;
  (e: 'update:volumes', volumes: Volume[]): void;
  (e: 'update:activeChapterId', id: number | string): void;
}>();

const router = useRouter();
const collapsedVolumes = ref<Set<string>>(new Set());
const selectedForBatch = ref<Set<string>>(new Set());


// ...

const activeData = computed(() => {
  console.log('[Outline] activeChapterId:', props.activeChapterId);
  console.log('[Outline] volumes:', props.volumes);
  
  for (const vol of props.volumes) {
    // Loose comparison for ID flexibility
    const chapter = vol.chapters.find(c => c.id == props.activeChapterId);
    if (chapter) {
      console.log('[Outline] Found chapter:', chapter);
      
      // 添加默认值,确保章节有必需的字段
      const enrichedChapter = {
        ...chapter,
        events: chapter.events || ['待添加事件节点...'],
        curve: chapter.curve || [
          { name: '开篇', value: 20 },
          { name: '激励', value: 30 },
          { name: '发展', value: 40 },
          { name: '高潮', value: 70 },
          { name: '回落', value: 40 },
          { name: '结尾', value: 30 },
        ],
        wordCount: chapter.wordCount || 3000
      };
      
      return { vol, chapter: enrichedChapter };
    }
  }
  
  console.log('[Outline] No matching chapter found');
  return null;
});

// --- D3 Chart Logic ---
const chartWidth = 600;
const chartHeight = 240;

const chartPath = computed(() => {
  if (!activeData.value) return '';
  const data = activeData.value.chapter.curve;
  
  const x = d3.scalePoint()
    .domain(data.map(d => d.name))
    .range([0, chartWidth])
    .padding(0.1);
    
  const y = d3.scaleLinear()
    .domain([0, 100])
    .range([chartHeight, 0]);

  const area = d3.area<any>()
    .x(d => x(d.name)!)
    .y0(chartHeight)
    .y1(d => y(d.value))
    .curve(d3.curveMonotoneX);

  return area(data) || '';
});

const chartLinePath = computed(() => {
  if (!activeData.value) return '';
  const data = activeData.value.chapter.curve;
  
  const x = d3.scalePoint()
    .domain(data.map(d => d.name))
    .range([0, chartWidth])
    .padding(0.1);
    
  const y = d3.scaleLinear()
    .domain([0, 100])
    .range([chartHeight, 0]);

  const line = d3.line<any>()
    .x(d => x(d.name)!)
    .y(d => y(d.value))
    .curve(d3.curveMonotoneX);

  return line(data) || '';
});

// --- Updates ---
const updateVolumes = (newVolumes: Volume[]) => {
    emit('update:volumes', newVolumes);
};

const updateChapterTitle = (newTitle: string) => {
    if (!activeData.value) return;
    const { vol, chapter } = activeData.value;
    
    const newVolumes = props.volumes.map(v => 
      v.id === vol.id 
        ? { ...v, chapters: v.chapters.map(c => c.id === chapter.id ? { ...c, title: newTitle } : c) }
        : v
    );
    updateVolumes(newVolumes);
};

const updateWordCount = (count: string) => {
    if (!activeData.value) return;
    const { vol, chapter } = activeData.value;
    
    const newVolumes = props.volumes.map(v => 
      v.id === vol.id 
        ? { ...v, chapters: v.chapters.map(c => c.id === chapter.id ? { ...c, wordCount: parseInt(count) || 0 } : c) }
        : v
    );
    updateVolumes(newVolumes);
};

const updateEvent = (index: number, text: string) => {
    if (!activeData.value) return;
    const { vol, chapter } = activeData.value;
    
    const newEvents = [...chapter.events];
    newEvents[index] = text;
    
    const newVolumes = props.volumes.map(v => 
      v.id === vol.id 
        ? { ...v, chapters: v.chapters.map(c => c.id === chapter.id ? { ...c, events: newEvents } : c) }
        : v
    );
    updateVolumes(newVolumes);
};

const addEvent = () => {
    if (!activeData.value) return;
    const { vol, chapter } = activeData.value;
    
    const newVolumes = props.volumes.map(v => 
      v.id === vol.id 
        ? { ...v, chapters: v.chapters.map(c => c.id === chapter.id ? { ...c, events: [...c.events, ''] } : c) }
        : v
    );
    updateVolumes(newVolumes);
};

const removeEvent = (index: number) => {
    if (!activeData.value) return;
    const { vol, chapter } = activeData.value;
    
    const newVolumes = props.volumes.map(v => 
      v.id === vol.id 
        ? { ...v, chapters: v.chapters.map(c => c.id === chapter.id ? { ...c, events: chapter.events.filter((_, i) => i !== index) } : c) }
        : v
    );
    updateVolumes(newVolumes);
};

const addNewChapter = (volId: number | string) => {
    const newId = Date.now(); // Number ID to match backend
    const newChapter: Chapter & { events: string[], curve: any[] } = {
          id: newId,
          volumeId: Number(volId), // Ensure number
          title: '未命名章节',
          status: 'DRAFT',
          orderIdx: 99,
          currentVersionId: null,
          events: [], // Extra UI fields
          curve: [
            { name: '开篇', value: 20 }, { name: '激励', value: 30 }, { name: '发展', value: 40 },
            { name: '高潮', value: 70 }, { name: '回落', value: 40 }, { name: '结尾', value: 30 },
          ]
    };

    const newVolumes = props.volumes.map(v => 
      v.id == volId 
      ? { ...v, chapters: [...v.chapters, newChapter] }
      : v
    );
    updateVolumes(newVolumes);
    emit('update:activeChapterId', newId);
};

const toggleVolume = (volId: number | string) => {
    // ... logic needs to handle numbers in Set?
    // Convert to string for Set key
    const key = String(volId);
    if (collapsedVolumes.value.has(key)) {
        collapsedVolumes.value.delete(key);
    } else {
        collapsedVolumes.value.add(key);
    }
};

const toggleSelectForBatch = (chapterId: number | string) => {
    const key = String(chapterId);
    if (selectedForBatch.value.has(key)) {
        selectedForBatch.value.delete(key);
    } else {
        selectedForBatch.value.add(key);
    }
};

const startBatchGen = () => {
    if (selectedForBatch.value.size === 0) return;
    
    const tasks: BatchTask[] = [];
    props.volumes.forEach(v => {
      v.chapters.forEach(c => {
        if (selectedForBatch.value.has(String(c.id))) {
          tasks.push({ chapterId: c.id, title: c.title, status: 'WAITING' });
        }
      });
    });
      emit('changeView', ViewState.RUNNING, RunningScenario.BATCH_GEN, { batchTasks: tasks });
};

const setActiveChapterId = (id: number | string) => {
    // 更新路由查询参数
    router.push({ 
        query: { 
            ...router.currentRoute.value.query,
            chapterId: String(id) 
        } 
    });
    // 也发出 emit 事件以保持向后兼容
    emit('update:activeChapterId', id);
};

const changeView = (view: ViewState, scenario?: RunningScenario, extra?: any) => {
    emit('changeView', view, scenario, extra);
};

const onBack = () => {
    emit('back');
};

const getStatusColor = (status: string) => {
    switch(status) {
        case 'completed': return 'text-green-500';
        case 'review_pending': return 'text-warning';
        case 'drafting': return 'text-primary';
        default: return 'text-text-secondary';
    }
};

const getStatusIcon = (status: string) => {
    switch(status) {
        case 'completed': return 'verified';
        case 'review_pending': return 'rate_review'; 
        case 'drafting': return 'edit_note';
        default: return 'radio_button_unchecked';
    }
};

</script>

<template>
    <div class="flex flex-col h-screen w-full bg-background-dark text-white font-display overflow-hidden">
      <header class="flex items-center justify-between px-4 md:px-6 py-3 border-b border-surface-highlight bg-background-dark shrink-0 z-20 shadow-lg">
         <div class="flex items-center gap-4">
             <button @click="onBack" class="text-text-secondary hover:text-white flex items-center gap-1">
                <span class="material-symbols-outlined">arrow_back</span>
                <span class="text-sm hidden md:inline">返回</span>
             </button>
             <div class="size-8 flex items-center justify-center text-primary">
                 <span class="material-symbols-outlined text-3xl">view_column</span>
             </div>
             <h2 class="text-lg font-bold truncate">大纲规划</h2>
         </div>
         <div class="flex gap-2 md:gap-3">
             <button 
                @click="changeView(ViewState.MEMORY)" 
                class="flex items-center gap-2 bg-surface-highlight/50 hover:bg-surface-highlight text-text-secondary hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors border border-white/5"
                title="查看全局伏笔与记忆库"
            >
                <span class="material-symbols-outlined text-sm">hub</span> <span class="hidden sm:inline">记忆库</span>
            </button>
            <div class="w-[1px] h-6 bg-surface-highlight/50 mx-1"></div>
            <button 
                v-if="selectedForBatch.size > 0"
                @click="startBatchGen"
                class="flex items-center gap-2 bg-accent hover:bg-cyan-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] animate-pulse"
            >
                <span class="material-symbols-outlined text-sm">bolt</span> <span class="hidden sm:inline">批量生成 ({{ selectedForBatch.size }})</span>
            </button>
            <button 
                @click="changeView(ViewState.RUNNING, RunningScenario.OUTLINE_GEN)" 
                class="flex items-center gap-2 bg-surface-highlight hover:bg-surface-highlight/80 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors border border-white/5"
            >
                <span class="material-symbols-outlined text-sm">psychology</span> <span class="hidden sm:inline">AI 补全</span>
            </button>
         </div>
      </header>

      <div class="flex flex-col md:flex-row flex-1 overflow-hidden">
           <!-- Sidebar - Navigation Tree -->
           <aside class="w-full md:w-[320px] bg-background-dark border-b md:border-b-0 md:border-r border-surface-highlight flex flex-col shrink-0 max-h-[200px] md:max-h-none overflow-y-auto">
               <div class="p-4 border-b border-surface-highlight/50 flex justify-between items-center bg-surface-highlight/5 sticky top-0 bg-background-dark z-10">
                   <h3 class="text-xs font-bold uppercase tracking-wider text-text-secondary">内容目录</h3>
                   <div class="flex gap-2">
                       <button @click="selectedForBatch = new Set()" class="text-[10px] text-text-secondary hover:text-white">清空</button>
                   </div>
               </div>
               <div class="flex-1 p-2 space-y-2 custom-scrollbar">
                    <div v-for="vol in volumes" :key="vol.id" class="mb-2">
                        <div 
                            class="flex items-center gap-2 px-3 py-2 rounded-lg text-white hover:bg-surface-highlight/20 cursor-pointer select-none group"
                            @click="toggleVolume(vol.id)"
                        >
                            <span class="material-symbols-outlined text-text-secondary text-lg transition-transform" :class="collapsedVolumes.has(String(vol.id)) ? '-rotate-90' : 'rotate-0'">expand_more</span>
                            <span class="font-bold text-sm truncate flex-1">{{ vol.title }}</span>
                            <button 
                                @click.stop="addNewChapter(vol.id)"
                                class="opacity-0 group-hover:opacity-100 p-1 hover:bg-primary/20 rounded text-text-secondary hover:text-primary transition-all"
                            >
                                <span class="material-symbols-outlined text-base">add</span>
                            </button>
                        </div>
                        
                        <div v-if="!collapsedVolumes.has(String(vol.id))" class="ml-4 pl-4 border-l border-surface-highlight space-y-1 mt-1">
                            <div 
                                v-for="chapter in vol.chapters"
                                :key="chapter.id"
                                @click="setActiveChapterId(chapter.id)"
                                class="group flex items-center gap-2 px-3 py-2 rounded-lg text-sm cursor-pointer transition-all border border-transparent"
                                :class="[
                                    activeChapterId == chapter.id 
                                    ? 'bg-primary/10 text-primary border-primary/20 font-medium' 
                                    : 'text-text-secondary hover:text-white hover:bg-surface-highlight/20'
                                ]"
                            >
                                <div 
                                    @click.stop="toggleSelectForBatch(chapter.id)"
                                    class="size-4 rounded border flex items-center justify-center transition-colors shrink-0"
                                    :class="[
                                        selectedForBatch.has(String(chapter.id)) 
                                        ? 'bg-accent border-accent text-white' 
                                        : 'border-surface-highlight group-hover:border-text-secondary'
                                    ]"
                                >
                                    <span v-if="selectedForBatch.has(String(chapter.id))" class="material-symbols-outlined text-[10px] font-bold">check</span>
                                </div>
                                <span class="truncate flex-1">{{ chapter.title }}</span>
                                <span class="material-symbols-outlined text-sm" :class="getStatusColor(chapter.status)">
                                    {{ getStatusIcon(chapter.status) }}
                                </span>
                            </div>
                        </div>
                    </div>
               </div>
           </aside>

           <!-- Main Editor -->
           <main class="flex-1 bg-[#0c0a15] overflow-y-auto custom-scrollbar relative min-w-0">
                <div v-if="activeData" class="w-full max-w-5xl mx-auto px-6 md:px-10 py-10 pb-32 animate-fade-in">
                    <!-- Breadcrumbs -->
                    <div class="flex items-center gap-2 text-text-secondary text-xs mb-6 overflow-hidden text-ellipsis whitespace-nowrap">
                         <span>结构规划</span> 
                         <span class="material-symbols-outlined text-[10px]">chevron_right</span> 
                         <span class="truncate">{{ activeData.vol.title }}</span>
                         <span class="material-symbols-outlined text-[10px]">chevron_right</span> 
                         <span class="text-primary truncate">{{ activeData.chapter.title }}</span>
                    </div>

                    <!-- Title & Metadata Editor -->
                    <div class="mb-8 border-b border-surface-highlight pb-8">
                         <div class="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
                             <input 
                                :value="activeData.chapter.title"
                                @input="(e) => updateChapterTitle((e.target as HTMLInputElement).value)"
                                class="bg-transparent text-2xl md:text-3xl font-black text-white w-full focus:outline-none focus:ring-0 placeholder-text-secondary/30"
                                placeholder="输入章节标题..."
                             />
                             <div class="shrink-0 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1"
                                :class="[
                                    activeData.chapter.status === 'review_pending' 
                                    ? 'bg-warning/10 text-warning border border-warning/20' 
                                    : activeData.chapter.status === 'completed'
                                        ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                                        : 'bg-surface-highlight text-text-secondary'
                                ]"
                             >
                                 <span v-if="activeData.chapter.status === 'review_pending'" class="material-symbols-outlined text-xs">smart_toy</span>
                                 {{ activeData.chapter.status === 'review_pending' ? 'AI 待审' : activeData.chapter.status === 'completed' ? '已定稿' : '草稿中' }}
                             </div>
                         </div>
                         
                         <div class="flex flex-col lg:flex-row items-start lg:items-center gap-4 lg:gap-6">
                             <div class="flex gap-4 w-full lg:w-auto">
                                 <div class="flex items-center gap-2 bg-surface-dark border border-surface-highlight rounded-xl px-4 py-2 flex-1 lg:flex-none">
                                     <span class="material-symbols-outlined text-text-secondary text-base">sticky_note_2</span>
                                     <input 
                                        type="number"
                                        :value="activeData.chapter.wordCount"
                                        @input="(e) => updateWordCount((e.target as HTMLInputElement).value)"
                                        class="bg-transparent text-sm font-mono text-white w-full lg:w-20 focus:outline-none text-right"
                                     />
                                     <span class="text-xs text-text-secondary shrink-0">字</span>
                                 </div>
                             </div>

                             <div class="ml-auto flex flex-wrap gap-2 w-full lg:w-auto justify-end">
                                <template v-if="activeData.chapter.status === 'review_pending'">
                                    <button 
                                        @click="changeView(ViewState.REVIEW, undefined, { chapterId: activeData.chapter.id })"
                                        class="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-warning hover:bg-warning/90 text-black text-sm font-bold px-6 py-2 rounded-xl transition-all shadow-glow hover:scale-105"
                                    >
                                        <span class="material-symbols-outlined text-lg">rate_review</span> 
                                        <span class="whitespace-nowrap">开始审核</span>
                                    </button>
                                </template>
                                <template v-else>
                                    <button 
                                        @click="toggleSelectForBatch(activeData.chapter.id)"
                                        class="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all border"
                                        :class="[
                                            selectedForBatch.has(String(activeData.chapter.id))
                                            ? 'bg-accent/20 border-accent text-accent'
                                            : 'bg-surface-highlight/30 border-surface-highlight text-text-secondary hover:text-white'
                                        ]"
                                    >
                                        <span class="material-symbols-outlined text-lg">queue</span>
                                        <span class="whitespace-nowrap">{{ selectedForBatch.has(String(activeData.chapter.id)) ? '已加入队列' : '批量' }}</span>
                                    </button>
                                    <button 
                                        @click="changeView(ViewState.RUNNING, RunningScenario.CHAPTER_GEN)" 
                                        class="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-primary hover:bg-indigo-500 text-white text-sm font-bold px-6 py-2 rounded-xl transition-all shadow-glow"
                                    >
                                        <span class="material-symbols-outlined text-lg">auto_fix</span> 
                                        <span class="whitespace-nowrap">单章生成</span>
                                    </button>
                                </template>
                             </div>
                         </div>
                    </div>

                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div class="space-y-4">
                            <h3 class="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2 mb-2">
                                <span class="material-symbols-outlined text-primary text-base">format_list_bulleted</span> 章节事件节点
                            </h3>
                            <div class="space-y-3">
                                <div v-for="(event, idx) in activeData.chapter.events" :key="idx" class="group flex items-start gap-4 bg-surface-dark border border-surface-highlight rounded-2xl p-4 hover:border-primary/30 transition-colors">
                                    <div class="mt-1 size-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold shrink-0">{{ idx + 1 }}</div>
                                    <textarea 
                                        :value="event"
                                        @input="(e) => updateEvent(idx, (e.target as HTMLInputElement).value)"
                                        class="w-full bg-transparent text-gray-300 text-sm leading-relaxed focus:outline-none resize-none min-h-[50px] custom-scrollbar"
                                        placeholder="输入该节点的情节描述..."
                                    />
                                    <button @click="removeEvent(idx)" class="opacity-0 group-hover:opacity-100 p-1 text-text-secondary hover:text-red-400">
                                        <span class="material-symbols-outlined text-sm">delete</span>
                                    </button>
                                </div>
                                <button 
                                    @click="addEvent"
                                    class="w-full py-4 border-2 border-dashed border-surface-highlight rounded-2xl text-text-secondary hover:text-white hover:border-primary/50 transition-all flex items-center justify-center gap-2 text-xs"
                                >
                                    <span class="material-symbols-outlined text-sm">add_circle</span> 添加新事件
                                </button>
                            </div>
                        </div>

                        <div class="space-y-6">
                            <h3 class="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2 mb-2">
                                <span class="material-symbols-outlined text-accent text-base">insights</span> 叙事节奏控制
                            </h3>
                            <div class="bg-surface-dark border border-surface-highlight rounded-2xl p-6 h-60 shadow-inner relative overflow-hidden">
                                 <svg class="w-full h-full" :viewBox="`0 0 ${chartWidth} ${chartHeight}`" preserveAspectRatio="none">
                                    <defs>
                                        <linearGradient id="colorCurvePlugin" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stop-color="#06b6d4" stop-opacity="0.3"/>
                                            <stop offset="95%" stop-color="#06b6d4" stop-opacity="0"/>
                                        </linearGradient>
                                    </defs>
                                    <!-- Area -->
                                    <path :d="chartPath" fill="url(#colorCurvePlugin)" />
                                    <!-- Line -->
                                    <path :d="chartLinePath" stroke="#06b6d4" stroke-width="3" fill="none" />
                                 </svg>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-else class="flex flex-col items-center justify-center h-full text-text-secondary animate-pulse p-10 text-center">
                    <div class="size-20 rounded-full border-2 border-dashed border-surface-highlight flex items-center justify-center mb-4">
                         <span class="material-symbols-outlined text-4xl">auto_stories</span>
                    </div>
                    <p class="font-bold tracking-widest text-xs uppercase">请从侧边栏选择章节进行编辑</p>
                </div>
           </main>
      </div>
    </div>
</template>
