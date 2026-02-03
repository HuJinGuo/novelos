<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ViewState, RunningScenario, type Project } from '../src/types';
import { useProjectStore } from '../src/stores/project';
import ApiSettingsModal from '../components/ApiSettingsModal.vue';

const emit = defineEmits<{
  (e: 'changeView', view: ViewState, scenario?: RunningScenario): void;
}>();

const projectStore = useProjectStore();
const prompt = ref("");
const isSettingsOpen = ref(false);
const isCreating = ref(false);

const changeView = (view: ViewState, scenario?: RunningScenario) => {
    emit('changeView', view, scenario);
};

onMounted(() => {
    projectStore.fetchProjects();
});

const handleStartEngine = async () => {
    if (!prompt.value.trim()) return;
    
    isCreating.value = true;
    try {
        await projectStore.createProject(prompt.value);
        changeView(ViewState.RUNNING, RunningScenario.WORLD_GEN);
    } catch (error) {
        alert("创建项目失败，请检查网络或配置。");
    } finally {
        isCreating.value = false;
    }
};

const handleOpenProject = async (project: Project) => {
    // 从数据库重新加载项目数据,确保获取最新的世界观设定
    await projectStore.selectProject(project.id);
    
    // 如果有世界观设定数据(从草稿或已确认的计划中加载),跳转到世界观页面
    if (projectStore.worldSettings) {
        changeView(ViewState.WORLD);
        return;
    }

    // 根据项目状态决定跳转到哪个页面
    if (project.status === 'DONE') {
        changeView(ViewState.FINISH);
    } else if (project.status === 'PLANNED') {
        changeView(ViewState.RUNNING, RunningScenario.WORLD_GEN);
    } else if (project.status === 'INIT') {
        // INIT 状态的项目跳转到世界观页面
        // 注意: selectProject 已经尝试加载了世界观数据
        // 如果数据库中有保存的世界观数据,会在上面的 if 条件中处理
        changeView(ViewState.WORLD);
    } else {
        changeView(ViewState.WRITING);
    }
};

const formatDate = (dateStr?: string) => {
    if (!dateStr) return '刚刚';
    return new Date(dateStr).toLocaleString();
};
</script>

<template>
    <div class="flex flex-col h-screen w-full bg-background-dark relative overflow-hidden">
      <!-- Background Ambience -->
      <div class="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div class="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px]"></div>
          <div class="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[100px]"></div>
      </div>

      <header class="flex items-center justify-between px-4 md:px-8 py-4 md:py-6 z-10 shrink-0">
        <div class="flex items-center gap-3">
            <div class="size-8 md:size-10 flex items-center justify-center text-primary bg-primary/10 rounded-xl">
                <span class="material-symbols-outlined md:text-2xl">bolt</span>
            </div>
            <h1 class="text-xl md:text-2xl font-black tracking-tight text-white">NOVEL<span class="text-primary">OS</span></h1>
        </div>
        <div class="flex gap-4">
             <!-- Settings Button -->
             <button 
                @click="isSettingsOpen = true"
                class="size-10 rounded-full bg-surface-highlight flex items-center justify-center text-text-secondary hover:text-white hover:bg-primary/20 hover:text-primary transition-all cursor-pointer border border-transparent hover:border-primary/30"
                title="API 管理"
             >
                <span class="material-symbols-outlined">settings_ethernet</span>
             </button>
             <div class="size-10 rounded-full border border-surface-highlight bg-[url('https://picsum.photos/seed/avatar/200')] bg-cover"></div>
        </div>
      </header>

      <ApiSettingsModal :isOpen="isSettingsOpen" @close="isSettingsOpen = false" />

      <main class="flex-1 z-10 flex flex-col items-center justify-center p-4 md:p-8 pb-20 md:pb-32 overflow-y-auto custom-scrollbar">
        
        <!-- Hero Input -->
        <div class="w-full max-w-2xl mb-12 md:mb-20 relative shrink-0 group">
            <div class="absolute -inset-1 bg-gradient-to-r from-primary via-accent to-primary rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
            <div class="relative bg-surface-dark border border-surface-highlight rounded-2xl p-2 flex flex-col shadow-2xl">
                <input 
                    type="text" 
                    v-model="prompt"
                    placeholder="用一句话描述你想写的小说..."
                    class="w-full bg-transparent border-none text-white text-base md:text-lg p-3 md:p-4 focus:ring-0 focus:outline-none placeholder-text-secondary/50"
                    @keyup.enter="handleStartEngine"
                />
                <div class="flex flex-col md:flex-row justify-between items-center px-2 md:px-4 pb-2 gap-3 md:gap-0">
                    <div class="flex gap-2 w-full md:w-auto overflow-x-auto no-scrollbar">
                        <button class="px-3 py-1.5 rounded-lg bg-surface-highlight/50 hover:bg-surface-highlight text-xs text-text-secondary hover:text-white transition-colors border border-white/5 flex items-center gap-1 whitespace-nowrap">
                            <span class="material-symbols-outlined text-sm">category</span> 流派
                        </button>
                        <button class="px-3 py-1.5 rounded-lg bg-surface-highlight/50 hover:bg-surface-highlight text-xs text-text-secondary hover:text-white transition-colors border border-white/5 flex items-center gap-1 whitespace-nowrap">
                             <span class="material-symbols-outlined text-sm">palette</span> 风格
                        </button>
                    </div>
                    <button 
                        @click="handleStartEngine"
                        :disabled="isCreating || !prompt.trim()"
                        class="w-full md:w-auto bg-primary hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-glow hover:shadow-lg whitespace-nowrap"
                    >
                        <span v-if="isCreating" class="material-symbols-outlined animate-spin text-lg">progress_activity</span>
                        <span v-else class="material-symbols-outlined text-lg">bolt</span>
                        {{ isCreating ? '创建中...' : '启动引擎' }}
                    </button>
                </div>
            </div>
        </div>

        <!-- Recent List -->
        <div class="w-full max-w-5xl shrink-0">
            <div class="flex items-center justify-between mb-6">
                <h3 class="text-white font-bold text-lg flex items-center gap-2">
                    <span class="material-symbols-outlined text-text-secondary">schedule</span>
                    最近项目
                </h3>
            </div>
            
            <div v-if="projectStore.projects.length === 0" class="text-center text-text-secondary py-10">
                暂无项目，请在上方输入创意开始创作。
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                <div 
                    v-for="project in projectStore.projects"
                    :key="project.id"
                    @click="handleOpenProject(project)"
                    class="bg-surface-dark border border-surface-highlight rounded-xl p-4 hover:border-primary/50 transition-all cursor-pointer relative overflow-hidden group"
                >
                    <div class="flex gap-4">
                        <div class="w-16 h-24 md:w-20 md:h-28 bg-cover bg-center rounded-lg shadow-lg shrink-0 group-hover:scale-105 transition-transform duration-500 bg-surface-highlight"></div>
                        <div class="flex flex-col justify-between py-1 flex-1 min-w-0">
                            <div>
                                <h4 class="text-white font-bold group-hover:text-primary transition-colors line-clamp-2 text-sm md:text-base">{{ project.title }}</h4>
                                <span class="text-[10px] px-2 py-0.5 rounded border mt-2 inline-block"
                                    :class="project.status === 'DONE' 
                                            ? 'bg-green-500/10 text-green-500 border-green-500/20' 
                                            : 'bg-primary/10 text-primary border-primary/20'"
                                >
                                    {{ project.status }}
                                </span>
                            </div>
                            <div>
                                <div class="text-[10px] text-text-secondary mt-2 flex justify-between">
                                    <span>{{ formatDate(project.updatedAt) }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

      </main>
    </div>
</template>

<style scoped>
</style>
