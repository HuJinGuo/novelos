<script setup lang="ts">
import { ViewState, type ProjectMemory } from '../src/types';
import MemoryGraph from '../components/MemoryGraph.vue';

const props = defineProps<{
  memory?: ProjectMemory;
}>();

const emit = defineEmits<{
  (e: 'back'): void;
}>();

</script>

<template>
    <div class="flex flex-col h-screen w-full bg-background-dark text-white font-display overflow-hidden">
         <header class="flex items-center justify-between px-6 py-3 border-b border-surface-highlight bg-[#151421] shrink-0 z-30">
             <div class="flex items-center gap-4">
                 <button @click="emit('back')" class="text-text-secondary hover:text-white flex items-center gap-1">
                    <span class="material-symbols-outlined">arrow_back</span>
                    <span class="text-sm">返回</span>
                </button>
                 <div class="size-8 flex items-center justify-center text-primary"><span class="material-symbols-outlined text-3xl">hub</span></div>
                 <h2 class="text-lg font-bold">记忆库 (Memory Bank)</h2>
             </div>
             <div class="flex gap-2">
                <button class="flex items-center justify-center rounded-lg size-10 bg-surface-highlight hover:bg-surface-highlight/80 text-white transition-colors">
                    <span class="material-symbols-outlined text-[20px]">notifications</span>
                </button>
                <div class="bg-center bg-no-repeat bg-cover rounded-full size-10 border-2 border-surface-highlight" style="background-image: url(https://picsum.photos/seed/avatar/100)"></div>
             </div>
         </header>

         <div class="flex flex-1 overflow-hidden relative">
             <main class="flex-1 relative flex flex-col bg-background-dark bg-[radial-gradient(#2a283e_1px,transparent_1px)] bg-[size:40px_40px]">
                 
                 {/* Left: Buried Points Overlay */}
                 <div class="absolute left-6 top-6 bottom-[180px] w-80 bg-surface-dark/95 backdrop-blur-sm border border-surface-highlight rounded-xl shadow-2xl z-20 flex flex-col overflow-hidden animate-fade-in">
                     <div class="p-4 border-b border-surface-highlight flex justify-between items-center bg-gradient-to-r from-surface-highlight/20 to-transparent">
                         <div>
                             <h3 class="text-white font-bold text-base flex items-center gap-2"><span class="material-symbols-outlined text-warning text-lg">visibility</span> 伏笔与暗坑</h3>
                             <p class="text-xs text-text-secondary mt-0.5">待填坑数量: <span class="text-white font-medium">{{ memory?.buriedPoints.filter(b => b.status === 'UNRESOLVED').length || 0 }}</span></p>
                         </div>
                     </div>
                     <div class="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                         <template v-if="memory?.buriedPoints && memory.buriedPoints.length > 0">
                              <div v-for="bp in memory.buriedPoints" :key="bp.id" class="bg-surface-highlight/10 hover:bg-surface-highlight/30 border border-surface-highlight/50 rounded-lg p-3 cursor-pointer transition-colors group">
                                  <div class="flex justify-between items-start mb-1">
                                      <span class="text-[10px] px-1.5 py-0.5 rounded font-bold"
                                        :class="bp.importance === 'HIGH' ? 'bg-red-500/20 text-red-500' : 'bg-surface-highlight text-text-secondary'"
                                      >{{ bp.importance === 'HIGH' ? '重要' : '普通' }}</span>
                                      <span class="text-[10px] text-text-secondary">{{ bp.status === 'RESOLVED' ? '已填坑' : '未解决' }}</span>
                                  </div>
                                  <p class="text-sm text-gray-300 line-clamp-3 mb-2 font-medium">{{ bp.content }}</p>
                                  <div class="flex items-center gap-2 text-[10px] text-text-secondary border-t border-white/5 pt-2">
                                      <span class="material-symbols-outlined text-xs">auto_stories</span> 来自章节 ID: {{ bp.chapterId }}
                                  </div>
                              </div>
                          </template>
                          <div v-else class="text-center text-text-secondary text-xs py-8">暂无记录</div>
                     </div>
                 </div>

                 {/* Graph Area (Visualization) */}
                 <div class="flex-1 relative overflow-hidden">
                      <MemoryGraph />
                 </div>
                 
                 {/* Timeline */}
                 <div class="h-44 bg-[#151421] border-t border-surface-highlight z-30 flex flex-col shrink-0">
                     <div class="px-6 py-2 border-b border-surface-highlight/50 flex justify-between items-center">
                         <h3 class="text-xs font-bold uppercase tracking-widest text-text-secondary flex items-center gap-2"><span class="material-symbols-outlined text-sm">history</span> 故事发展时间轴</h3>
                     </div>
                     <div class="flex-1 overflow-x-auto overflow-y-hidden flex items-center px-10 relative custom-scrollbar">
                         <div class="absolute left-0 right-0 top-1/2 h-0.5 bg-surface-highlight -translate-y-1/2"></div>
                         <div class="flex gap-12 relative w-full min-w-max pb-4 pt-8">
                             <template v-if="memory?.timeline && memory.timeline.length > 0">
                                  <div v-for="(event, idx) in memory.timeline" :key="event.id" class="relative group cursor-pointer w-48 text-center flex flex-col items-center">
                                      <div class="absolute top-[-25px] left-1/2 -translate-x-1/2 size-6 rounded-full border-2 z-10 flex items-center justify-center transition-all"
                                        :class="idx === memory.timeline.length - 1 
                                            ? 'bg-surface-dark border-accent shadow-[0_0_10px_rgba(6,182,212,0.6)]' 
                                            : 'bg-surface-dark border-text-secondary'"
                                      >
                                          <div v-if="idx === memory.timeline.length - 1" class="size-2 bg-accent rounded-full"></div>
                                      </div>
                                      <div class="text-[10px] text-text-secondary mb-1 font-mono">{{ event.timestamp }}</div>
                                      <h4 class="text-sm font-bold mb-1" :class="idx === memory.timeline.length - 1 ? 'text-accent' : 'text-gray-300'">{{ event.title }}</h4>
                                      <p class="text-[10px] text-text-secondary line-clamp-2 px-2 opacity-0 group-hover:opacity-100 transition-opacity bg-surface-dark p-2 rounded border border-surface-highlight absolute top-12 w-full z-20">
                                          {{ event.summary }}
                                      </p>
                                  </div>
                             </template>
                              <div v-else class="text-text-secondary text-sm ml-4">暂无时间线记录...</div>
                         </div>
                     </div>
                 </div>
             </main>
         </div>
    </div>
</template>
