<script setup lang="ts">
import { ref } from 'vue';
import { ViewState } from '../src/types';
import { useProjectStore } from '../src/stores/project';
import { storeToRefs } from 'pinia';

const props = defineProps<{
  chapter: any; // Type mismatch handling for V1
}>();

const emit = defineEmits<{
  (e: 'changeView', view: ViewState): void;
  (e: 'back'): void;
}>();

const projectStore = useProjectStore();
const { currentChapterContent } = storeToRefs(projectStore);
const isGenerating = ref(false);

const handleGenerate = async () => {
    if (!props.chapter) return;
    isGenerating.value = true;
    try {
        await projectStore.generateChapterContent(props.chapter.id);
    } finally {
        isGenerating.value = false;
    }
};

const handleSave = () => {
    // Implement save logic (Update chapter version)
    alert("Saved (Draft)");
};
</script>

<template>
    <div class="flex flex-col h-screen w-full bg-background-dark text-white font-display">
      <header class="flex items-center justify-between px-6 py-4 border-b border-surface-highlight bg-background-dark/80 backdrop-blur z-20 sticky top-0">
          <div class="flex items-center gap-4">
               <button @click="emit('back')" class="flex items-center gap-2 text-text-secondary hover:text-white transition-colors">
                   <span class="material-symbols-outlined">arrow_back</span>
                   <span class="text-sm font-bold">返回大纲</span>
               </button>
               <div class="h-6 w-px bg-surface-highlight/50 mx-2"></div>
               <div>
                   <h2 class="text-lg font-bold">{{ chapter?.title || '未选择章节' }}</h2>
                   <div class="flex items-center gap-2 text-xs text-text-secondary mt-0.5">
                        <span class="material-symbols-outlined text-[10px]">timer</span>
                        <span>上次编辑: 刚刚</span>
                   </div>
               </div>
          </div>
          <div class="flex gap-3">
              <button 
                @click="handleGenerate"
                :disabled="isGenerating"
                class="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2 rounded-xl transition-all border border-primary/20"
              >
                  <span class="material-symbols-outlined text-sm" :class="{ 'animate-spin': isGenerating }">auto_fix</span>
                  {{ isGenerating ? 'AI 写作中...' : 'AI 续写' }}
              </button>
              <button @click="handleSave" class="bg-primary hover:bg-indigo-500 text-white px-6 py-2 rounded-xl font-bold shadow-glow transition-all">
                  保存草稿
              </button>
          </div>
      </header>

      <main class="flex-1 flex overflow-hidden">
          <div class="flex-1 max-w-4xl mx-auto p-8 w-full overflow-y-auto custom-scrollbar">
              <textarea 
                 v-if="currentChapterContent"
                 v-model="currentChapterContent.content"
                 class="w-full h-full bg-transparent border-none focus:ring-0 text-white text-lg leading-loose resize-none placeholder-text-secondary/30"
                 placeholder="开始写作..."
              ></textarea>
              <div v-else class="flex flex-col items-center justify-center h-full text-text-secondary">
                  <span class="material-symbols-outlined text-4xl mb-4">edit_document</span>
                  <p>点击上方 "AI 续写" 生成内容，或直接开始写作。</p>
              </div>
          </div>
      </main>
    </div>
</template>
