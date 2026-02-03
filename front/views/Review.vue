<script setup lang="ts">
import { ViewState, RunningScenario, type Chapter } from '../src/types';

const props = defineProps<{
  chapter?: Chapter | null;
}>();

const emit = defineEmits<{
  (e: 'changeView', view: ViewState, scenario?: RunningScenario, extra?: any): void;
  (e: 'back'): void;
  (e: 'finalize', chapter: Chapter): void;
}>();

</script>

<template>
    <div v-if="!chapter" class="flex items-center justify-center h-screen text-text-secondary">No Chapter Selected</div>
    <div v-else class="flex flex-col h-screen w-full bg-background-light dark:bg-background-dark text-white font-display overflow-hidden">
         <header class="flex items-center justify-between px-4 md:px-6 py-3 border-b border-surface-highlight bg-surface-dark shrink-0 z-20">
            <div class="flex items-center gap-4">
                 <button @click="emit('back')" class="text-text-secondary hover:text-white flex items-center gap-1">
                    <span class="material-symbols-outlined">arrow_back</span>
                    <span class="text-sm hidden sm:inline">返回大纲</span>
                </button>
                <div class="size-8 flex items-center justify-center text-primary bg-primary/10 rounded-lg shrink-0">
                    <span class="material-symbols-outlined text-2xl">rate_review</span>
                </div>
                <h2 class="text-base font-bold hidden sm:block">人工审核</h2>
                <span class="text-xs bg-surface-highlight px-2 py-0.5 rounded text-text-secondary truncate max-w-[150px] sm:max-w-none">
                    {{ chapter.title }}
                </span>
            </div>
            <div class="flex items-center gap-2">
                 <span class="text-text-secondary text-xs hidden sm:inline">AI 综合评分</span>
                 <span class="text-2xl font-black text-primary">{{ chapter.aiReview?.score || 0 }}</span>
                 <span class="text-xs text-text-secondary">/100</span>
            </div>
        </header>

        <div class="flex flex-col lg:flex-row flex-1 overflow-hidden">
            <!-- Content Area -->
            <main class="flex-1 bg-[#0c0a15] overflow-y-auto relative flex justify-center custom-scrollbar order-1 lg:order-1 min-w-0">
                <div class="w-full max-w-3xl px-6 md:px-12 py-10 md:py-12 pb-32">
                     <div class="text-center mb-10 md:mb-16 opacity-80">
                         <h1 class="text-2xl md:text-3xl font-serif font-bold text-gray-200 mb-4 tracking-wider">{{ chapter.title }}</h1>
                     </div>
                     <article class="text-base md:text-lg leading-8 md:leading-9 text-gray-300 font-sans tracking-wide space-y-6 whitespace-pre-wrap">
                         {{ chapter.content || "暂无内容..." }}
                     </article>
                </div>
            </main>

            <!-- AI Review Sidebar -->
            <aside class="w-full lg:w-[420px] bg-surface-dark border-t lg:border-t-0 lg:border-l border-surface-highlight flex flex-col shrink-0 shadow-xl z-10 order-2 lg:order-2 max-h-[300px] lg:max-h-none overflow-y-auto">
                 <!-- Planner AI Header -->
                 <div class="p-4 md:p-5 border-b border-surface-highlight bg-primary/5 flex flex-col gap-2 sticky top-0 bg-surface-dark/95 backdrop-blur z-20">
                     <div class="flex items-center gap-2">
                         <div class="size-6 rounded bg-primary text-white flex items-center justify-center shadow-glow">
                             <span class="material-symbols-outlined text-sm">psychology</span>
                         </div>
                         <h3 class="text-white font-bold text-sm">策划 AI (Planner) 预审报告</h3>
                     </div>
                     <p class="text-xs text-gray-400 bg-surface-dark/50 p-2 rounded border border-primary/20">
                         {{ chapter.aiReview?.summary || "AI 正在分析本章内容..." }}
                     </p>
                 </div>

                 <div class="flex-1 p-4 md:p-5 space-y-6 custom-scrollbar">
                     <div>
                         <h4 class="text-xs font-bold text-text-secondary uppercase mb-3 flex items-center gap-2">
                             <span class="material-symbols-outlined text-sm">bug_report</span> 发现的问题
                         </h4>
                         <div class="space-y-3">
                             <template v-if="chapter.aiReview?.issues && chapter.aiReview.issues.length > 0">
                                 <div v-for="(issue, idx) in chapter.aiReview.issues" :key="idx" class="group cursor-pointer bg-surface-highlight/10 hover:bg-surface-highlight/20 border-l-4 border-warning rounded-r-lg p-3 transition-all hover:translate-x-1">
                                      <div class="flex justify-between items-start mb-1">
                                          <span class="flex items-center gap-1.5 text-warning font-bold text-[10px] bg-warning/10 px-2 py-0.5 rounded">建议优化</span>
                                      </div>
                                      <p class="text-gray-300 text-sm font-medium">{{ issue }}</p>
                                  </div>
                             </template>
                             <p v-else class="text-xs text-text-secondary">暂无明显问题。</p>
                         </div>
                     </div>
                 </div>

                 <!-- Action Buttons -->
                 <div class="p-4 md:p-5 border-t border-surface-highlight bg-surface-dark/95 backdrop-blur-sm z-20 space-y-3 sticky bottom-0">
                     <button 
                        @click="emit('finalize', chapter)" 
                        class="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 text-white font-bold py-3 md:py-3.5 rounded-lg shadow-lg text-sm"
                     >
                         <span class="material-symbols-outlined">cloud_upload</span> 定稿并整理至记忆库
                     </button>
                     <div class="flex gap-2">
                         <button 
                            @click="emit('changeView', ViewState.WRITING, undefined, { chapterId: chapter.id })" 
                            class="flex-1 flex items-center justify-center gap-2 bg-surface-highlight hover:bg-surface-highlight/80 text-white font-bold py-3 md:py-3.5 rounded-lg border border-white/5 text-sm"
                         >
                             <span class="material-symbols-outlined">edit</span> 进入精修
                         </button>
                         <button 
                            @click="emit('changeView', ViewState.RUNNING, RunningScenario.CHAPTER_GEN, { chapterId: chapter.id })"
                            class="flex-1 flex items-center justify-center gap-2 bg-surface-highlight hover:bg-surface-highlight/80 text-white font-bold py-3 md:py-3.5 rounded-lg border border-white/5 text-sm"
                         >
                             <span class="material-symbols-outlined">refresh</span> 驳回重写
                         </button>
                     </div>
                 </div>
            </aside>
        </div>
    </div>
</template>
