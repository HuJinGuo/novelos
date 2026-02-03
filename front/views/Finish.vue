<script setup lang="ts">
import { ViewState } from '../src/types';

const emit = defineEmits<{
  (e: 'changeView', view: ViewState): void;
  (e: 'back'): void;
}>();

</script>

<template>
    <div class="flex flex-col h-screen w-full bg-background-dark text-white font-display overflow-hidden">
        <header class="flex items-center justify-between px-4 md:px-6 py-3 border-b border-surface-highlight bg-background-dark shrink-0 z-20">
             <div class="flex items-center gap-4">
                 <button @click="emit('back')" class="text-text-secondary hover:text-white flex items-center gap-1">
                    <span class="material-symbols-outlined">arrow_back</span>
                    <span class="text-sm hidden sm:inline">返回</span>
                </button>
                 <div class="size-8 flex items-center justify-center text-primary"><span class="material-symbols-outlined text-3xl">auto_stories</span></div>
                 <h2 class="text-lg font-bold">完结</h2>
             </div>
             <div class="flex gap-2 md:gap-4">
                <button @click="emit('changeView', ViewState.WRITING)" class="text-xs md:text-sm text-text-secondary hover:text-primary transition-colors">查看内容</button>
                <button @click="emit('changeView', ViewState.WORLD)" class="text-xs md:text-sm text-text-secondary hover:text-primary transition-colors">查看设定</button>
                <button @click="emit('changeView', ViewState.OUTLINE)" class="text-xs md:text-sm text-text-secondary hover:text-primary transition-colors">查看大纲</button>
             </div>
        </header>

        <div class="flex flex-col lg:flex-row flex-1 overflow-hidden">
            <aside class="w-full lg:w-[260px] bg-background-dark border-b lg:border-b-0 lg:border-r border-surface-highlight flex flex-col shrink-0 overflow-y-auto max-h-[150px] lg:max-h-none order-2 lg:order-1">
                 <div class="p-4 md:p-6 border-b border-surface-highlight/50"><h3 class="text-sm font-bold uppercase tracking-wider text-text-secondary flex items-center gap-2"><span class="material-symbols-outlined text-lg">bar_chart</span> 统计</h3></div>
                 <div class="p-4 md:p-6 space-y-4 md:space-y-8 flex-1">
                     <div>
                         <p class="text-text-secondary text-xs mb-1 uppercase tracking-wide">总字数</p>
                         <div class="text-3xl font-serif font-bold text-white tracking-tight">452,890</div>
                         <div class="text-xs text-green-400 mt-1 flex items-center gap-1"><span class="material-symbols-outlined text-[10px]">trending_up</span> 100% 目标达成</div>
                     </div>
                     <div>
                         <p class="text-text-secondary text-xs mb-1 uppercase tracking-wide">创作时长</p>
                         <div class="text-2xl font-serif font-bold text-white">186 <span class="text-sm font-sans font-normal text-text-secondary">天</span></div>
                     </div>
                 </div>
            </aside>

            <main class="flex-1 bg-[#0c0a15] relative flex flex-col items-center justify-center py-10 px-4 md:px-8 order-1 lg:order-2 overflow-y-auto">
                 <div class="absolute inset-0 overflow-hidden pointer-events-none">
                     <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px]"></div>
                 </div>
                 <div class="relative z-10 perspective-[1000px] mb-12 group mt-8 lg:mt-0">
                      <div class="w-[280px] md:w-[360px] aspect-[2/3] bg-surface-dark rounded-r-lg shadow-book relative transform transition-transform duration-500 group-hover:rotate-y-[-5deg] group-hover:scale-105 overflow-hidden flex flex-col border border-white/5">
                           <div class="absolute left-0 top-0 bottom-0 w-4 z-20 book-spine" style="background: linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 20%, rgba(0,0,0,0.2) 100%)"></div>
                           <div class="flex-1 bg-gradient-to-b from-surface-highlight/30 to-background-dark p-8 flex flex-col items-center text-center relative">
                                <div class="mt-12 mb-auto z-10">
                                     <h1 class="font-serif text-3xl md:text-4xl font-bold text-white mb-4 tracking-widest leading-snug drop-shadow-lg">深渊<br/>回响</h1>
                                </div>
                                <div class="mb-8 z-10">
                                     <p class="text-text-secondary text-xs mb-2">作者</p>
                                     <p class="text-white font-serif text-lg tracking-wide">林墨染</p>
                                </div>
                           </div>
                      </div>
                 </div>
                 <div class="flex flex-col gap-4 relative z-10 w-full max-w-[240px]">
                     <button class="relative group w-full">
                         <div class="absolute -inset-1 bg-gradient-to-r from-primary via-indigo-500 to-primary rounded-xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
                         <div class="relative flex items-center justify-center gap-3 px-8 py-4 bg-primary hover:bg-indigo-600 rounded-xl leading-none text-white font-bold tracking-wide transition-all shadow-glow w-full">
                             <span class="material-symbols-outlined">verified</span> 定稿并导出
                         </div>
                     </button>
                     <button 
                         @click="emit('changeView', ViewState.HOME)"
                         class="flex items-center justify-center gap-3 px-8 py-4 bg-surface-highlight hover:bg-surface-highlight/80 rounded-xl leading-none text-white font-bold tracking-wide transition-all w-full"
                     >
                         <span class="material-symbols-outlined">home</span> 返回首页
                     </button>
                 </div>
            </main>

            <aside class="w-full lg:w-[280px] bg-background-dark border-t lg:border-t-0 lg:border-l border-surface-highlight flex flex-col shrink-0 order-3 lg:order-3 max-h-[200px] lg:max-h-none overflow-y-auto">
                 <div class="p-4 md:p-6 border-b border-surface-highlight/50"><h3 class="text-sm font-bold uppercase tracking-wider text-text-secondary flex items-center gap-2"><span class="material-symbols-outlined text-lg">download</span> 导出</h3></div>
                 <div class="p-4 md:p-6 space-y-4">
                     <button class="w-full text-left group relative bg-surface-highlight/10 hover:bg-surface-highlight/20 border border-surface-highlight hover:border-primary/50 rounded-xl p-4 transition-all duration-200">
                         <div class="flex items-center gap-3 mb-2">
                             <span class="flex items-center justify-center size-8 rounded bg-red-500/10 text-red-500"><span class="material-symbols-outlined text-lg">picture_as_pdf</span></span>
                             <span class="text-white font-bold text-sm">PDF</span>
                         </div>
                     </button>
                      <button class="w-full text-left group relative bg-surface-highlight/10 hover:bg-surface-highlight/20 border border-surface-highlight hover:border-primary/50 rounded-xl p-4 transition-all duration-200">
                         <div class="flex items-center gap-3 mb-2">
                             <span class="flex items-center justify-center size-8 rounded bg-green-500/10 text-green-500"><span class="material-symbols-outlined text-lg">book</span></span>
                             <span class="text-white font-bold text-sm">EPUB</span>
                         </div>
                     </button>
                 </div>
            </aside>
        </div>
    </div>
</template>
