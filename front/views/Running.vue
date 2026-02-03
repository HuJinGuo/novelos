<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { ViewState, RunningScenario, type BatchTask } from '../src/types';
import { useProjectStore } from '../src/stores/project';
import { TERMINAL_LOGS } from '../constants';

const props = defineProps<{
  scenario: RunningScenario;
  batchTasks?: BatchTask[];
}>();

const emit = defineEmits<{
  (e: 'complete'): void;
  (e: 'back'): void;
}>();

const projectStore = useProjectStore();
const progress = ref(0);
const currentTaskIndex = ref(0);
const isProcessing = ref(false);
const errorMsg = ref<string | null>(null);

let timer: ReturnType<typeof setInterval> | null = null;

// Fake logs generator
const logs = ref<any[]>([]);
const addLog = (msg: string, type: 'INFO' | 'WARN' | 'SYS' = 'INFO') => {
    logs.value.unshift({ time: new Date().toLocaleTimeString(), type, msg });
    if (logs.value.length > 50) logs.value.pop();
};

const startSimulation = async () => {
    if (isProcessing.value) return;
    isProcessing.value = true;
    errorMsg.value = null;
    logs.value = [];
    progress.value = 5;

    // Start progress faker
    timer = setInterval(() => {
        if (progress.value < 90) {
            progress.value += Math.random() * 2;
        }
    }, 500);

    try {
        if (props.scenario === RunningScenario.WORLD_GEN) {
             addLog("初始化 AI 世界观架构师...", 'SYS');
             const idea = projectStore.currentProject?.title || "New Novel";
             addLog(`发送创意上下文: ${idea}`, 'INFO');
             
             // 调用世界观生成方法
             await projectStore.generateWorld(idea);
             addLog("世界观生成成功", 'SYS');
             progress.value = 100;
             setTimeout(() => emit('complete'), 500);
        } else if (props.scenario === RunningScenario.OUTLINE_GEN) {
             addLog("初始化 AI 大纲规划师...", 'SYS');
             addLog("正在基于世界观生成章节大纲...", 'INFO');
             
             // 调用大纲生成方法
             await projectStore.generateOutline();
             addLog("章节大纲生成成功", 'SYS');
             progress.value = 100;
             setTimeout(() => emit('complete'), 500);
        } else {
            // Other scenarios
            addLog("批量处理功能在 V1 后端尚未完全实现", 'WARN');
            progress.value = 100;
            setTimeout(() => emit('complete'), 1000);
        }
    } catch (e) {
        console.error(e);
        errorMsg.value = "AI Generation Failed. Please check backend logs.";
        addLog("Error: " + e, 'WARN');
        clearInterval(timer!);
    } finally {
        if (timer) clearInterval(timer);
        isProcessing.value = false;
    }
};

onMounted(() => {
    startSimulation();
});

onUnmounted(() => {
    if (timer) clearInterval(timer);
});

// Restart if scenario changes
watch(() => props.scenario, () => {
    startSimulation();
});

const title = computed(() => {
    switch (props.scenario) {
      case RunningScenario.WORLD_GEN: return "正在生成世界观系统...";
      case RunningScenario.OUTLINE_GEN: return "正在构建叙事大纲架构...";
      case RunningScenario.CHAPTER_GEN: return "正在撰写当前章节内容...";
      case RunningScenario.BATCH_GEN: return `批量生成中...`;
      default: return "处理中...";
    }
});
</script>

<template>
    <div class="flex flex-col h-screen w-full bg-background-dark text-white font-display overflow-hidden">
      <header class="flex items-center justify-between px-4 md:px-6 py-3 border-b border-surface-highlight bg-background-dark z-20 shrink-0">
        <div class="flex items-center gap-4">
           <button @click="emit('back')" class="text-text-secondary hover:text-white flex items-center gap-1">
             <span class="material-symbols-outlined">arrow_back</span>
             <span class="text-sm hidden sm:inline">中断任务</span>
           </button>
           <div class="flex items-center gap-3">
              <span class="material-symbols-outlined text-primary text-3xl">terminal</span>
              <h2 class="text-lg font-bold">代理集群控制器</h2>
           </div>
        </div>
      </header>

      <main class="flex-1 flex flex-col p-4 md:p-6 overflow-hidden relative">
        <!-- Progress Display -->
        <div class="bg-surface-dark border border-surface-highlight rounded-2xl p-6 mb-6 shadow-2xl relative overflow-hidden shrink-0">
             <div class="flex flex-col sm:flex-row justify-between sm:items-end mb-4 relative z-10 gap-2 sm:gap-0">
                 <div>
                    <h1 class="text-xl md:text-2xl font-black mb-1">{{ title }}</h1>
                    <p class="text-text-secondary text-sm">
                        {{ errorMsg ? errorMsg : 'AI 代理正在根据预设参数进行多线程协同计算...' }}
                    </p>
                 </div>
                 <div class="text-right">
                     <span class="text-4xl font-black text-primary">{{ Math.floor(progress) }}<span class="text-lg">%</span></span>
                 </div>
             </div>
             <div class="h-2 bg-surface-highlight rounded-full w-full overflow-hidden relative">
                  <div class="h-full bg-gradient-to-r from-primary to-accent shadow-glow transition-all duration-300" :style="{ width: `${progress}%` }"></div>
             </div>
             <div v-if="errorMsg" class="mt-4 text-red-400 bg-red-400/10 p-2 rounded text-sm">
                 {{ errorMsg }}
                 <button @click="startSimulation" class="ml-2 underline text-white">Retry</button>
             </div>
        </div>

        <div class="flex flex-col lg:grid lg:grid-cols-12 gap-6 flex-1 min-h-0">
            <!-- Terminal Column -->
            <div class="lg:col-span-12 bg-[#08070e] border border-surface-highlight rounded-2xl flex flex-col overflow-hidden shadow-2xl relative min-h-0 flex-1">
                 <div class="px-5 py-3 border-b border-surface-highlight/20 flex items-center justify-between bg-black/40">
                    <div class="flex gap-1.5">
                        <div class="size-2.5 rounded-full bg-red-500/20"></div>
                        <div class="size-2.5 rounded-full bg-yellow-500/20"></div>
                        <div class="size-2.5 rounded-full bg-green-500/20"></div>
                    </div>
                    <span class="text-[10px] font-mono text-text-secondary">LLM_CORE_ORCHESTRATOR_V2</span>
                 </div>
                 <div class="flex-1 p-6 font-mono text-sm overflow-y-auto custom-scrollbar">
                      <div class="space-y-4">
                          <div v-for="(log, i) in logs" :key="i" class="flex gap-4 animate-fade-in">
                              <span class="text-text-secondary/40 shrink-0">{{ log.time }}</span>
                              <span :class="log.type === 'WARN' ? 'text-warning' : log.type === 'SYS' ? 'text-accent' : 'text-primary'">[{{ log.type }}]</span>
                              <p class="text-gray-400">{{ log.msg }}</p>
                          </div>
                      </div>
                 </div>
            </div>
        </div>
      </main>
    </div>
</template>
