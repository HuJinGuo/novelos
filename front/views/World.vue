<script setup lang="ts">
import { ref, reactive, watchEffect, computed } from 'vue';
import { ViewState, RunningScenario, type WorldData, type Location, type Character, type CoreSettings, type Force, type KeyObject } from '../src/types';
import { useProjectStore } from '../src/stores/project';
import { storeToRefs } from 'pinia';

const emit = defineEmits<{
  (e: 'changeView', view: ViewState, scenario?: RunningScenario): void;
  (e: 'back'): void;
}>();

// --- Types ---

type SelectionType = 'CORE' | 'GEO' | 'FORCE' | 'ITEM' | 'CHAR' | 'PLOT' | 'ATMOSPHERE';

// --- Initial Data ---
const INITIAL_DATA: WorldData = {
  core: {
    title: "天逆：混沌之脉",
    theme_tags: ["东方玄幻", "逆天改命", "血腥美学"],
    one_sentence_pitch: "身负被神界诅咒的‘废脉’少年，在必死之局中吞噬了远古邪神的本源，自此踏上一条以暴制暴、独断万古的修罗之道。",
    world_truth: { 
        surface_rules: [
            "玄力至上：世间万物皆有玄气，玄力等级决定了一个人的尊严、地位乃至生存权，弱者如蝼蚁。",
            "宗门法则：四大圣地制定的规则即是天条，忤逆圣地者，九族皆灭。"
        ],
        hidden_truth: "世人膜拜的‘创世真神’实则是窃取了混沌本源的背叛者，而被封印的‘邪神’一脉才是维护世界平衡的真正守护者。"
    },
    power_system: {
        name: "玄脉九境",
        hierarchy: ["初玄境", "入玄境", "真玄境", "地玄境", "天玄境", "王玄境", "霸玄境", "君玄境", "神玄境"],
        price: "逆天修行需承受‘天劫雷罚’，且修习禁忌邪功会逐渐侵蚀理智。"
    }
  },
  atmosphere: {
    visual_style: "极具张力的东方幻想画卷，既有仙气缭绕的云端天宫，也有岩浆流淌的炼狱战场。",
    sensory_elements: ["丹药炼制时的焦香", "高阶玄技撕裂空气的爆鸣", "淡血腥味"]
  },
  geography: [
    { id: 'loc1', name: "流云死地", tag: "绝望开局之地", scenery: "荒芜峡谷，常年被灰色的毒瘴笼罩，阳光呈现病态的惨白色。" }
  ],
  forces: [
    { id: 'org1', name: "天道盟", ideology: "顺天者昌，逆天者亡", role: "Dominator", asset: "神界通道钥匙" }
  ],
  key_objects: [
    { id: 'item1', name: "天毒珠", form: "碧绿色珠子", significance: "混沌七宝之一，能无视防御释放万毒。" }
  ],
  characters: [
    {
      id: '1',
      name: "云澈",
      archetype: "狂傲的复仇修罗",
      avatar_prompt: "Anime style, young male protagonist, red and black robes, intense gaze, holding a heavy greatsword.",
      psychology: {
        surface_goal: "向践踏过他的人复仇",
        true_desire: "建立绝对的安全感",
        fear: "失去至亲之人"
      },
      signature_ability: "【邪神诀·陨月】"
    }
  ],
  plot_engine: {
    inciting_incident: "大婚之日被围攻致死后重生。",
    central_conflict: "重生主角与旧秩序修真界之间的死战。"
  },
  consistency_analysis: "设定基本完善。"
};

const projectStore = useProjectStore();
const { worldSettings } = storeToRefs(projectStore);

const data = ref<WorldData>(worldSettings.value || INITIAL_DATA);

watchEffect(() => {
    if (worldSettings.value) {
        data.value = worldSettings.value;
    }
});

const selection = ref<{type: SelectionType, id?: string}>({type: 'CORE'});

// --- Handlers ---
const addLocation = () => {
    data.value.geography.push({ id: Date.now().toString(), name: "新地点", tag: "标签", scenery: "环境描写..." });
};
const deleteLocation = (id: string) => {
    data.value.geography = data.value.geography.filter(g => g.id !== id);
};

const addForce = () => {
    data.value.forces.push({ id: Date.now().toString(), name: "新势力", ideology: "信条", role: "Shadow", asset: "资源" });
};
const deleteForce = (id: string) => {
    data.value.forces = data.value.forces.filter(f => f.id !== id);
};

const addKeyObject = () => {
    data.value.key_objects.push({ id: Date.now().toString(), name: "新物品", form: "物理形态", significance: "重要性" });
};
const deleteKeyObject = (id: string) => {
    data.value.key_objects = data.value.key_objects.filter(i => i.id !== id);
};

const saveWorld = async () => {
    await projectStore.saveWorldSettings(data.value);
    alert('世界观已保存');
};

const changeView = (view: ViewState, scenario?: RunningScenario) => {
    emit('changeView', view, scenario);
};

const onBack = () => {
    emit('back');
};
</script>


<template>
    <div class="flex flex-col h-screen w-full bg-background-dark text-white font-display overflow-hidden">
      <!-- Header -->
      <header class="flex items-center justify-between px-4 md:px-6 py-3 border-b border-white/10 bg-background-dark/80 backdrop-blur-md shrink-0 z-20 sticky top-0">
         <div class="flex items-center gap-4">
             <button @click="onBack" class="text-text-secondary hover:text-white flex items-center gap-1 transition-all hover:translate-x-[-2px]">
                <span class="material-symbols-outlined">arrow_back</span>
                <span class="text-sm">返回</span>
             </button>
             <div class="size-8 flex items-center justify-center text-primary">
                 <span class="material-symbols-outlined text-3xl">public</span>
             </div>
             <h2 class="text-lg font-bold bg-gradient-to-r from-white to-primary bg-clip-text text-transparent">世界观设定</h2>
         </div>
         <div class="flex items-center gap-3">
            <button @click="saveWorld" class="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white/70 border border-white/10 rounded-lg px-4 py-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95">
                <span class="material-symbols-outlined text-sm">cloud_sync</span>
                <span>同步云端</span>
            </button>
            <button 
                @click="changeView(ViewState.RUNNING, RunningScenario.OUTLINE_GEN)"
                class="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white rounded-lg px-4 py-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-glow"
            >
                <span class="material-symbols-outlined text-sm">auto_stories</span>
                <span>生成大纲</span>
            </button>
            <button class="flex items-center justify-center rounded-lg size-10 bg-surface-highlight/50 hover:bg-surface-highlight hover:scale-110 text-white transition-all duration-300">
                <span class="material-symbols-outlined text-[20px]">notifications</span>
            </button>
            <div class="bg-center bg-no-repeat bg-cover rounded-full size-10 border-2 border-surface-highlight" style="background-image: url(https://picsum.photos/seed/avatar/100)"></div>
         </div>
      </header>

      <div class="flex flex-col lg:flex-row flex-1 overflow-hidden">
        <!-- Sidebar -->
        <aside class="w-full lg:w-[280px] bg-background-dark/50 backdrop-blur-md border-r border-white/10 flex flex-col shrink-0 lg:h-full max-h-[200px] lg:max-h-none overflow-y-auto shadow-[inset_0_0_20px_rgba(99,102,241,0.05)]">
            <div class="p-4 border-b border-white/10 flex justify-between items-center sticky top-0 bg-background-dark/80 backdrop-blur-md z-10">
              <h3 class="text-sm font-bold uppercase tracking-wider bg-gradient-to-r from-text-secondary to-primary bg-clip-text text-transparent">世界架构</h3>
              <button class="text-text-secondary hover:text-white"><span class="material-symbols-outlined text-lg">add_circle</span></button>
            </div>
            <div class="flex-1 p-3 space-y-2 custom-scrollbar">
              <!-- Core Settings Item -->
              <div 
                @click="selection = {type: 'CORE'}"
                class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 transition-all duration-200 hover:translate-x-1"
                :class="selection.type === 'CORE' ? 'bg-primary/20 text-white shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'hover:bg-surface-highlight/50 text-text-secondary hover:text-white'"
              >
                <div class="flex items-center gap-3">
                  <span class="material-symbols-outlined" :class="selection.type === 'CORE' ? 'text-primary' : ''">hexagon</span>
                  <span class="text-sm font-medium">核心设定</span>
                </div>
              </div>

               <!-- Atmosphere Item -->
               <div 
                @click="selection = {type: 'ATMOSPHERE'}"
                class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 transition-colors"
                :class="selection.type === 'ATMOSPHERE' ? 'bg-primary/20 text-white' : 'hover:bg-surface-highlight/50 text-text-secondary hover:text-white'"
              >
                <div class="flex items-center gap-3">
                  <span class="material-symbols-outlined" :class="selection.type === 'ATMOSPHERE' ? 'text-primary' : ''">palette</span>
                  <span class="text-sm font-medium">氛围与风格</span>
                </div>
              </div>
      
              <!-- Characters Group -->
              <details class="group" open>
                <summary class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 hover:bg-surface-highlight/30 transition-all duration-200 text-white select-none">
                  <div class="flex items-center gap-3">
                    <span class="material-symbols-outlined text-text-secondary">groups</span>
                    <span class="text-sm font-medium">角色档案</span>
                  </div>
                  <span class="material-symbols-outlined text-text-secondary text-lg group-open:rotate-180 transition-transform">expand_more</span>
                </summary>
                <div class="pl-4 mt-1 space-y-1 border-l border-surface-highlight ml-4">
                  <div 
                    v-for="char in data.characters"
                    :key="char.id"
                    @click="selection = {type: 'CHAR', id: char.id}"
                    class="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer text-sm transition-all duration-200"
                    :class="[
                      selection.type === 'CHAR' && selection.id === char.id
                        ? 'bg-primary/20 text-white border-l-2 border-primary shadow-[0_0_15px_rgba(99,102,241,0.15)]'
                        : 'text-text-secondary hover:text-white hover:bg-surface-highlight/30 hover:translate-x-1'
                    ]"
                  >
                    <span>{{ char.name }}</span>
                    <span class="ml-auto text-[10px] px-1.5 py-0.5 rounded font-bold bg-surface-highlight text-text-secondary">
                      {{ char.archetype.substring(0,2) }}
                    </span>
                  </div>
                </div>
              </details>
      
              <!-- Geography Item -->
              <div 
                @click="selection = {type: 'GEO'}"
                class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 transition-colors"
                :class="selection.type === 'GEO' ? 'bg-primary/20 text-white' : 'hover:bg-surface-highlight/50 text-text-secondary hover:text-white'"
              >
                <div class="flex items-center gap-3">
                  <span class="material-symbols-outlined" :class="selection.type === 'GEO' ? 'text-primary' : ''">map</span>
                  <span class="text-sm font-medium">地理环境</span>
                </div>
              </div>

              <!-- Forces Item -->
              <div 
                @click="selection = {type: 'FORCE'}"
                class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 transition-colors"
                :class="selection.type === 'FORCE' ? 'bg-primary/20 text-white' : 'hover:bg-surface-highlight/50 text-text-secondary hover:text-white'"
              >
                <div class="flex items-center gap-3">
                  <span class="material-symbols-outlined" :class="selection.type === 'FORCE' ? 'text-primary' : ''">account_balance</span>
                  <span class="text-sm font-medium">势力与派系</span>
                </div>
              </div>

              <!-- Key Items Item -->
              <div 
                @click="selection = {type: 'ITEM'}"
                class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 transition-colors"
                :class="selection.type === 'ITEM' ? 'bg-primary/20 text-white' : 'hover:bg-surface-highlight/50 text-text-secondary hover:text-white'"
              >
                <div class="flex items-center gap-3">
                  <span class="material-symbols-outlined" :class="selection.type === 'ITEM' ? 'text-primary' : ''">auto_fix</span>
                  <span class="text-sm font-medium">关键物品与法宝</span>
                </div>
              </div>

               <!-- Plot Engine Item -->
               <div 
                @click="selection = {type: 'PLOT'}"
                class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 transition-colors"
                :class="selection.type === 'PLOT' ? 'bg-primary/20 text-white' : 'hover:bg-surface-highlight/50 text-text-secondary hover:text-white'"
              >
                <div class="flex items-center gap-3">
                  <span class="material-symbols-outlined" :class="selection.type === 'PLOT' ? 'text-primary' : ''">auto_stories</span>
                  <span class="text-sm font-medium">剧情引擎</span>
                </div>
              </div>
            </div>

        </aside>

        <!-- Main Content -->
        <main class="flex-1 bg-gradient-to-br from-[#0c0a15] via-[#0f0e17] to-[#0c0a15] overflow-y-auto relative flex flex-col items-center custom-scrollbar min-w-0">
            <!-- Core Content -->
            <div v-if="selection.type === 'CORE'" class="w-full max-w-4xl px-6 md:px-8 py-10 pb-32 animate-fade-in">
                <div class="flex items-center gap-2 text-text-secondary text-xs mb-6">
                    <span>世界观</span> <span class="material-symbols-outlined text-[10px]">chevron_right</span> <span class="text-white">核心设定</span>
                </div>
                <div class="flex flex-col mb-8 border-b border-white/10 pb-6">
                   <input 
                      v-model="data.core.title"
                      class="bg-transparent text-3xl md:text-4xl font-black text-white w-full focus:outline-none focus:ring-0 placeholder-text-secondary/30 mb-4"
                      placeholder="书名 (具有文学性)"
                   />
                   <div class="flex flex-wrap gap-2 mb-4">
                        <div v-for="(tag, idx) in data.core.theme_tags" :key="idx" class="flex items-center bg-primary/10 rounded-full px-3 py-1 text-xs border border-primary/30 text-primary">
                            <input v-model="data.core.theme_tags[idx]" class="bg-transparent w-20 focus:w-24 focus:outline-none text-center outline-none" />
                            <button @click="data.core.theme_tags.splice(idx, 1)" class="ml-1 hover:text-white transition-colors">×</button>
                        </div>
                        <button @click="data.core.theme_tags.push('新标签')" class="bg-surface-highlight/30 hover:bg-surface-highlight py-1 px-3 rounded-full text-[10px] text-text-secondary border border-white/5 transition-all">
                            + 标签
                        </button>
                   </div>
                </div>
                
                <div class="space-y-6">
                   <!-- One Sentence Pitch -->
                   <div class="bg-surface-dark/80 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-primary/50 hover:shadow-[0_0_20px_rgba(99,102,241,0.15)] transition-all duration-300 group">
                       <div class="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-surface-highlight/30 to-surface-highlight/10 flex justify-between items-center">
                           <div class="flex items-center gap-2">
                               <span class="material-symbols-outlined text-primary">campaign</span>
                               <h3 class="text-white font-bold text-lg">一句话宣讲 (Pitch)</h3>
                           </div>
                       </div>
                       <div class="p-6">
                           <textarea 
                              v-model="data.core.one_sentence_pitch"
                              class="w-full bg-surface-highlight/10 backdrop-blur-sm border border-white/10 rounded-lg text-gray-300 text-base leading-relaxed focus:outline-none focus:border-primary/50 focus:bg-surface-highlight/20 min-h-[80px] p-4 resize-none custom-scrollbar transition-all duration-200"
                              placeholder="一句话高概念介绍 (类似Netflix的Logline)..."
                           />
                       </div>
                   </div>

                   <!-- World Truth -->
                   <div class="section-card">
                       <div class="section-header border-b border-white/5 bg-gradient-to-r from-surface-highlight/10 to-transparent px-6 py-4">
                           <div class="flex items-center gap-2">
                               <span class="material-symbols-outlined text-primary">visibility</span>
                               <h3 class="text-white font-bold text-lg">世界真相 (World Truth)</h3>
                           </div>
                       </div>
                       <div class="p-6 space-y-4">
                           <div>
                               <label class="text-xs text-text-secondary font-bold uppercase tracking-widest mb-2 block">世人皆知的规则 (Surface Rules)</label>
                               <div v-for="(rule, idx) in data.core.world_truth.surface_rules" :key="idx" class="flex items-center gap-2 mb-2 group/entry">
                                   <span class="text-text-secondary text-xs w-6">{{ idx + 1 }}</span>
                                   <input 
                                      v-model="data.core.world_truth.surface_rules[idx]"
                                      class="flex-1 bg-surface-highlight/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:bg-surface-highlight/20 transition-colors"
                                      placeholder="世人皆知的规则..."
                                   />
                                   <button @click="data.core.world_truth.surface_rules.splice(idx, 1)" class="opacity-0 group-hover/entry:opacity-100 text-text-secondary hover:text-red-500">
                                       <span class="material-symbols-outlined text-sm">close</span>
                                   </button>
                               </div>
                               <button @click="data.core.world_truth.surface_rules.push('')" class="text-primary hover:text-white text-[10px] flex items-center gap-1 mt-1 font-bold">
                                   + 添加规则
                               </button>
                           </div>
                           <div class="pt-4 border-t border-white/5">
                               <label class="text-xs text-red-400 font-bold uppercase tracking-widest mb-2 block flex items-center gap-2">
                                   <span class="material-symbols-outlined text-sm">lock</span> 底层真相 (Hidden Truth)
                               </label>
                               <textarea 
                                  v-model="data.core.world_truth.hidden_truth"
                                  class="w-full bg-red-500/5 backdrop-blur-sm border border-red-500/20 rounded-lg text-gray-300 text-sm leading-relaxed p-4 focus:outline-none focus:border-red-500/40 min-h-[100px] resize-none"
                                  placeholder="世界底层的残酷真相或被掩盖的历史..."
                               />
                           </div>
                       </div>
                   </div>
                   
                   <!-- Power System -->
                   <div class="section-card">
                       <div class="section-header border-b border-white/5 bg-gradient-to-r from-surface-highlight/10 to-transparent px-6 py-4 flex justify-between items-center">
                           <div class="flex items-center gap-2">
                               <span class="material-symbols-outlined text-primary">bolt</span>
                               <h3 class="text-white font-bold text-lg">力量体系 (Power System)</h3>
                           </div>
                           <input 
                              v-model="data.core.power_system.name"
                              class="bg-surface-highlight/50 px-3 py-1 rounded text-xs text-white outline-none focus:ring-1 focus:ring-primary/50"
                              placeholder="力量体系名称"
                           />
                       </div>
                       <div class="p-6 space-y-4">
                           <div>
                               <label class="text-xs text-text-secondary font-bold uppercase mb-2 block">等级划分 (Hierarchy)</label>
                               <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
                                   <div v-for="(lv, idx) in data.core.power_system.hierarchy" :key="idx" class="flex items-center bg-surface-highlight/20 rounded border border-white/5 px-2 py-1 group/lv">
                                       <span class="text-[10px] text-text-secondary w-4">#{{idx + 1}}</span>
                                       <input v-model="data.core.power_system.hierarchy[idx]" class="bg-transparent text-xs text-white focus:outline-none w-full" />
                                       <button @click="data.core.power_system.hierarchy.splice(idx,1)" class="opacity-0 group-hover/lv:opacity-100 text-text-secondary hover:text-red-400">×</button>
                                   </div>
                                   <button @click="data.core.power_system.hierarchy.push('')" class="border border-dashed border-white/20 rounded text-[10px] text-text-secondary py-1 hover:border-primary/50 hover:text-primary transition-all">
                                       + 等级
                                   </button>
                               </div>
                           </div>
                           <div class="pt-2">
                               <label class="text-xs text-primary/80 font-bold uppercase mb-2 block">获得代价 (Price)</label>
                               <textarea 
                                  v-model="data.core.power_system.price"
                                  class="w-full bg-primary/5 border border-primary/20 rounded-lg text-gray-300 text-sm p-4 focus:outline-none focus:border-primary/40 min-h-[80px] resize-none"
                                  placeholder="获得力量必须付出的具体代价..."
                               />
                           </div>
                       </div>
                   </div>
                </div>
            </div>

             <!-- Atmosphere Content -->
             <div v-if="selection.type === 'ATMOSPHERE'" class="w-full max-w-4xl px-6 md:px-8 py-10 pb-32 animate-fade-in">
                <div class="flex items-center gap-2 text-text-secondary text-xs mb-6">
                    <span>世界观</span> <span class="material-symbols-outlined text-[10px]">chevron_right</span> <span class="text-white">氛围与风格</span>
                </div>
                <div class="mb-8 border-b border-surface-highlight pb-6">
                   <h1 class="text-3xl md:text-4xl font-black text-white">氛围渲染</h1>
                </div>
                <div class="space-y-6">
                    <div class="section-card">
                        <div class="section-header border-b border-white/5 bg-gradient-to-r from-surface-highlight/10 to-transparent px-6 py-4">
                            <div class="flex items-center gap-2">
                                <span class="material-symbols-outlined text-primary">brush</span>
                                <h3 class="text-white font-bold text-lg">视觉风格 (Visual Style)</h3>
                            </div>
                        </div>
                        <div class="p-6">
                            <textarea 
                               v-model="data.atmosphere.visual_style"
                               class="w-full bg-surface-highlight/10 backdrop-blur-sm border border-white/10 rounded-lg text-gray-300 text-sm leading-relaxed p-4 focus:outline-none focus:border-primary/50 focus:bg-surface-highlight/20 min-h-[100px] resize-none"
                               placeholder="描述世界的美学色彩、建筑风格、环境氛围..."
                            />
                        </div>
                    </div>
                    <div class="section-card">
                        <div class="section-header border-b border-white/5 bg-gradient-to-r from-surface-highlight/10 to-transparent px-6 py-4">
                            <div class="flex items-center gap-2">
                                <span class="material-symbols-outlined text-primary">sensors</span>
                                <h3 class="text-white font-bold text-lg">感官元素 (Sensory Elements)</h3>
                            </div>
                        </div>
                        <div class="p-6">
                            <div v-for="(element, idx) in data.atmosphere.sensory_elements" :key="idx" class="flex items-center gap-2 mb-2 group/entry">
                                <span class="text-primary text-xs w-6">{{ idx + 1 }}</span>
                                <input 
                                   v-model="data.atmosphere.sensory_elements[idx]"
                                   class="flex-1 bg-surface-highlight/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:bg-surface-highlight/20"
                                   placeholder="例如：空气中飘荡的机油味..."
                                />
                                <button @click="data.atmosphere.sensory_elements.splice(idx, 1)" class="opacity-0 group-hover/entry:opacity-100 text-text-secondary hover:text-red-500">
                                   <span class="material-symbols-outlined text-sm">close</span>
                                </button>
                            </div>
                            <button @click="data.atmosphere.sensory_elements.push('')" class="text-primary hover:text-white text-[10px] mt-2 font-bold">+ 添加感官细节</button>
                        </div>
                    </div>
                </div>
             </div>

             <!-- Plot Engine Content -->
             <div v-if="selection.type === 'PLOT'" class="w-full max-w-4xl px-6 md:px-8 py-10 pb-32 animate-fade-in">
                <div class="flex items-center gap-2 text-text-secondary text-xs mb-6">
                    <span>世界观</span> <span class="material-symbols-outlined text-[10px]">chevron_right</span> <span class="text-white">剧情引擎</span>
                </div>
                <div class="mb-8 border-b border-surface-highlight pb-6 flex justify-between items-end">
                   <h1 class="text-3xl md:text-4xl font-black text-white">剧情发动机</h1>
                   <button 
                      @click="changeView(ViewState.RUNNING, RunningScenario.OUTLINE_GEN)"
                      class="flex items-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 rounded-lg px-6 py-2 text-sm font-bold transition-all hover:scale-105"
                   >
                      <span class="material-symbols-outlined">auto_mode</span>
                      点火！生成章节大纲
                   </button>
                </div>
                <div class="space-y-6">
                    <div class="section-card border-l-4 border-primary">
                        <div class="section-header border-b border-white/5 bg-gradient-to-r from-primary/10 to-transparent px-6 py-4">
                            <div class="flex items-center gap-2">
                                <span class="material-symbols-outlined text-primary">play_circle</span>
                                <h3 class="text-white font-bold text-lg text-primary">开端事件 (Inciting Incident)</h3>
                            </div>
                        </div>
                        <div class="p-6">
                            <textarea 
                               v-model="data.plot_engine.inciting_incident"
                               class="w-full bg-primary/5 border border-primary/20 rounded-lg text-gray-300 text-sm leading-relaxed p-4 focus:outline-none focus:border-primary/50 min-h-[100px]"
                               placeholder="打破现状、迫使主角行动的第一个重大事件..."
                            />
                        </div>
                    </div>
                    <div class="section-card border-l-4 border-red-500">
                        <div class="section-header border-b border-white/5 bg-gradient-to-r from-red-500/10 to-transparent px-6 py-4">
                            <div class="flex items-center gap-2">
                                <span class="material-symbols-outlined text-red-500">swords</span>
                                <h3 class="text-white font-bold text-lg text-red-400">核心矛盾 (Central Conflict)</h3>
                            </div>
                        </div>
                        <div class="p-6">
                            <textarea 
                               v-model="data.plot_engine.central_conflict"
                               class="w-full bg-red-500/5 border border-red-500/20 rounded-lg text-gray-300 text-sm leading-relaxed p-4 focus:outline-none focus:border-red-500/50 min-h-[100px]"
                               placeholder="驱动故事长期发展的主要对抗或矛盾..."
                            />
                        </div>
                    </div>
                </div>
             </div>

            <!-- Geography Content -->
            <div v-if="selection.type === 'GEO'" class="w-full max-w-4xl px-6 md:px-8 py-10 pb-32 animate-fade-in">
                <div class="flex items-center gap-2 text-text-secondary text-xs mb-6">
                    <span>世界观</span> <span class="material-symbols-outlined text-[10px]">chevron_right</span> <span class="text-white">地理环境</span>
                </div>
                <div class="flex justify-between items-end mb-8 border-b border-surface-highlight pb-6">
                   <h1 class="text-3xl md:text-4xl font-black text-white">地理图鉴</h1>
                   <button @click="addLocation" class="flex items-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 hover:border-primary/50 rounded-lg px-4 py-2 text-sm font-bold transition-all duration-200 hover:scale-105 hover:shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                      <span class="material-symbols-outlined text-lg">add_location</span> 新增地点
                   </button>
                </div>
                
                 <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div v-for="loc in data.geography" :key="loc.id" class="bg-surface-dark/80 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-primary/30 hover:shadow-[0_0_20px_rgba(99,102,241,0.1)] transition-all duration-300 group relative">
                        <div class="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-surface-highlight/30 to-surface-highlight/10">
                            <input 
                               v-model="loc.name"
                               class="bg-transparent text-xl font-bold text-white w-full focus:outline-none mb-2"
                               placeholder="地点名称"
                            />
                            <input 
                               v-model="loc.tag"
                               class="bg-primary/10 text-xs font-bold text-primary px-3 py-1 rounded-full inline-block focus:outline-none border border-primary/30"
                               placeholder="地点标签 (如: 绝望源头)"
                            />
                        </div>
                        <div class="p-6">
                            <textarea 
                               v-model="loc.scenery"
                               class="w-full bg-transparent text-gray-300 text-sm leading-relaxed focus:outline-none min-h-[80px] resize-none custom-scrollbar"
                               placeholder="描述该地点的场景特征、地貌、气候..."
                            />
                        </div>
                        <button 
                           @click="deleteLocation(loc.id)"
                           class="absolute top-4 right-4 opacity-0 text-text-secondary hover:text-red-400 transition-all p-2 group-hover:opacity-100 bg-surface-dark/80 rounded-lg"
                        >
                            <span class="material-symbols-outlined text-lg">delete</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Forces Content -->
            <div v-else-if="selection.type === 'FORCE'" class="w-full max-w-4xl px-6 md:px-8 py-10 pb-32 animate-fade-in">
                <div class="breadcrumb flex items-center gap-2 text-text-secondary text-xs mb-6">
                    <span>世界观</span> <span class="material-symbols-outlined text-[10px]">chevron_right</span> <span class="text-white">势力与派系</span>
                </div>
                <div class="page-title-row flex justify-between items-end mb-8 border-b border-surface-highlight pb-6">
                   <h1 class="text-3xl md:text-4xl font-black text-white">势力谱系</h1>
                   <button @click="addForce" class="flex items-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 rounded-lg px-4 py-2 text-sm font-bold transition-colors">
                      <span class="material-symbols-outlined text-lg">add_circle</span> 新增势力
                   </button>
                </div>
                 <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div v-for="force in data.forces" :key="force.id" class="bg-surface-dark/80 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-primary/30 hover:shadow-[0_0_20px_rgba(99,102,241,0.1)] transition-all duration-300 group relative">
                        <div class="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-surface-highlight/30 to-surface-highlight/10">
                            <div class="flex gap-3 items-center mb-3">
                                <input 
                                   v-model="force.name"
                                   class="bg-transparent text-xl font-bold text-white flex-1 focus:outline-none"
                                   placeholder="势力名称"
                                />
                                <select v-model="force.role" class="bg-surface-highlight/50 text-[10px] text-white rounded-full px-3 py-1 outline-none border border-white/10 hover:border-primary/50 transition-colors uppercase font-bold tracking-wider">
                                    <option value="Dominator">统治者</option>
                                    <option value="Rebel">反抗者</option>
                                    <option value="Shadow">中间势力</option>
                                </select>
                            </div>
                            <input 
                               v-model="force.asset"
                               class="bg-primary/10 text-[10px] font-bold text-primary px-3 py-1 rounded-full inline-block focus:outline-none border border-primary/30 uppercase tracking-widest"
                               placeholder="掌握的核心资产 (资源/钥匙)"
                            />
                        </div>
                        <div class="p-6">
                            <textarea 
                               v-model="force.ideology"
                               class="w-full bg-transparent text-gray-300 text-sm leading-relaxed focus:outline-none min-h-[80px] resize-none custom-scrollbar"
                               placeholder="势力的核心宗旨、信条、行事逻辑..."
                            />
                        </div>
                        <button 
                           @click="deleteForce(force.id)"
                           class="absolute top-4 right-4 opacity-0 text-text-secondary hover:text-red-400 transition-all p-2 group-hover:opacity-100 bg-surface-dark/80 rounded-lg"
                        >
                            <span class="material-symbols-outlined text-lg">delete</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Key Objects Content -->
            <div v-else-if="selection.type === 'ITEM'" class="w-full max-w-4xl px-6 md:px-8 py-10 pb-32 animate-fade-in">
                <div class="breadcrumb flex items-center gap-2 text-text-secondary text-xs mb-6">
                    <span>世界观</span> <span class="material-symbols-outlined text-[10px]">chevron_right</span> <span class="text-white">关键物品与法宝</span>
                </div>
                <div class="page-title-row flex justify-between items-end mb-8 border-b border-surface-highlight pb-6">
                   <h1 class="text-3xl md:text-4xl font-black text-white">万物志</h1>
                   <button @click="addKeyObject" class="flex items-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 rounded-lg px-4 py-2 text-sm font-bold transition-colors">
                      <span class="material-symbols-outlined text-lg">add_circle</span> 新增物品
                   </button>
                </div>
                 <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div v-for="item in data.key_objects" :key="item.id" class="bg-surface-dark/80 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-primary/30 hover:shadow-[0_0_20px_rgba(99,102,241,0.1)] transition-all duration-300 group relative">
                        <div class="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-surface-highlight/30 to-surface-highlight/10">
                            <input 
                               v-model="item.name"
                               class="bg-transparent text-xl font-bold text-white w-full focus:outline-none mb-3"
                               placeholder="物品名称"
                            />
                            <input 
                               v-model="item.form"
                               class="bg-primary/10 text-[10px] font-black text-primary px-3 py-1 rounded-full inline-block focus:outline-none border border-primary/30 uppercase tracking-widest"
                               placeholder="物理形态 (例: 碧绿色珠子)"
                            />
                        </div>
                        <div class="p-6">
                            <textarea 
                               v-model="item.significance"
                               class="w-full bg-transparent text-gray-300 text-sm leading-relaxed focus:outline-none min-h-[80px] resize-none custom-scrollbar"
                               placeholder="描述该物品的功能或剧情重要性..."
                            />
                        </div>
                        <button 
                           @click="deleteKeyObject(item.id)"
                           class="absolute top-4 right-4 opacity-0 text-text-secondary hover:text-red-400 transition-all p-2 group-hover:opacity-100 bg-surface-dark/80 rounded-lg"
                        >
                            <span class="material-symbols-outlined text-lg">delete</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Character Content -->
            <div v-else-if="selection.type === 'CHAR' && selection.id" class="w-full max-w-4xl px-6 md:px-8 py-10 pb-32 animate-fade-in">
                <template v-for="char in [data.characters.find(c => c.id === selection.id)]" :key="char?.id">
                <div v-if="char">
                     <div class="breadcrumb flex items-center gap-2 text-text-secondary text-xs mb-6">
                         <span>世界观</span> <span class="material-symbols-outlined text-[10px]">chevron_right</span>
                         <span>角色</span> <span class="material-symbols-outlined text-[10px]">chevron_right</span>
                         <span class="text-white">{{ char.name }}</span>
                     </div>
    
                     <!-- Header -->
                     <div class="flex flex-col md:flex-row justify-between items-start mb-10 border-b border-surface-highlight pb-6 gap-6">
                         <div class="flex flex-col sm:flex-row gap-6 w-full">
                             <div class="bg-center bg-no-repeat bg-cover rounded-xl w-24 h-32 shadow-lg border-2 border-white/10 hover:border-primary/50 shrink-0 mx-auto sm:mx-0 relative transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] group/avatar overflow-hidden">
                                <div class="w-full h-full bg-surface-dark/50 flex flex-col items-center justify-center p-2 text-center overflow-hidden">
                                     <span class="text-[8px] text-white/40 leading-tight">{{ char.avatar_prompt || '未设置原画描述' }}</span>
                                </div>
                                <button class="absolute inset-0 bg-primary/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center">
                                    <span class="material-symbols-outlined text-white">image</span>
                                </button>
                             </div>
                             <div class="flex flex-col pt-1 w-full">
                                 <div class="flex flex-wrap items-center gap-3 mb-2">
                                     <input 
                                        v-model="char.name"
                                        class="bg-transparent text-3xl md:text-4xl font-black text-white w-auto focus:outline-none border-b border-transparent hover:border-surface-highlight focus:border-primary transition-colors max-w-full md:max-w-[300px]" 
                                     />
                                     <div class="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest bg-primary/20 text-primary border border-primary/30">
                                         ARCHETYPE
                                     </div>
                                 </div>
                                 <input 
                                    v-model="char.archetype"
                                    class="bg-transparent text-primary text-sm font-bold w-full focus:outline-none mb-1"
                                    placeholder="角色原型 (如: 狂傲的复仇修罗)"
                                 />
                                 <input 
                                    v-model="char.signature_ability"
                                    class="bg-transparent text-red-400 text-xs font-bold leading-relaxed w-full focus:outline-none"
                                    placeholder="核心招式/能力 (如: 【邪神诀·陨月】)"
                                 />
                             </div>
                         </div>
                         <div class="flex gap-2 shrink-0 w-full md:w-auto">
                             <button 
                                 @click="changeView(ViewState.RUNNING, RunningScenario.WORLD_GEN)" 
                                 class="flex-1 md:flex-none flex items-center justify-center bg-surface-highlight hover:bg-surface-highlight/80 text-white rounded-lg px-4 py-2 transition-colors text-sm border border-white/5"
                             >
                                 <span class="material-symbols-outlined text-lg mr-2">refresh</span>
                                 重置
                             </button>
                             <button 
                                @click="saveWorld"
                                class="flex-1 md:flex-none flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white text-sm font-bold px-6 py-2 rounded-lg transition-colors shadow-glow hover:shadow-lg"
                             >
                                <span class="material-symbols-outlined text-lg">save</span> 
                                保存
                             </button>
                         </div>
                     </div>
    
                     <!-- Sections -->
                     <div class="space-y-6">
                         <!-- Psychology -->
                         <div class="section-card border-l-4 border-primary">
                             <div class="section-header border-b border-white/5 bg-gradient-to-r from-primary/10 to-transparent px-6 py-4">
                                 <div class="flex items-center gap-2">
                                     <span class="material-symbols-outlined text-primary">psychology</span>
                                     <h3 class="text-white font-bold text-lg">内心世界 (Psychology)</h3>
                                 </div>
                             </div>
                             <div class="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                                 <div>
                                     <label class="text-[10px] text-text-secondary font-bold uppercase mb-2 block tracking-widest">表面目标 (Surface Goal)</label>
                                     <textarea v-model="char.psychology.surface_goal" class="w-full bg-surface-highlight/10 rounded-lg p-3 text-sm text-gray-300 focus:outline-none focus:bg-surface-highlight/20 h-24 resize-none"></textarea>
                                 </div>
                                 <div class="border-l border-white/5 pl-6">
                                     <label class="text-[10px] text-primary font-bold uppercase mb-2 block tracking-widest">真实欲望 (True Desire)</label>
                                     <textarea v-model="char.psychology.true_desire" class="w-full bg-primary/5 rounded-lg p-3 text-sm text-gray-300 focus:outline-none focus:bg-primary/10 h-24 resize-none"></textarea>
                                 </div>
                                 <div class="border-l border-white/5 pl-6">
                                     <label class="text-[10px] text-red-400 font-bold uppercase mb-2 block tracking-widest">深层恐惧 (Fear)</label>
                                     <textarea v-model="char.psychology.fear" class="w-full bg-red-400/5 rounded-lg p-3 text-sm text-gray-300 focus:outline-none focus:bg-red-400/10 h-24 resize-none"></textarea>
                                 </div>
                             </div>
                         </div>

                         <!-- Avatar Prompt -->
                         <div class="section-card">
                             <div class="section-header border-b border-white/5 px-6 py-4 flex justify-between items-center">
                                 <div class="flex items-center gap-2">
                                     <span class="material-symbols-outlined text-primary">image_search</span>
                                     <h3 class="text-white font-bold text-lg">角色原画描述词 (Avatar Prompt)</h3>
                                 </div>
                                 <button class="btn-xs-primary">生成图片</button>
                             </div>
                             <div class="p-6">
                                 <textarea 
                                    v-model="char.avatar_prompt"
                                    class="w-full bg-surface-highlight/10 backdrop-blur-sm border border-white/10 rounded-lg text-gray-300 text-sm leading-relaxed focus:outline-none p-4 min-h-[80px] resize-none"
                                    placeholder="用于生成角色原画的详细描述语..."
                                 />
                             </div>
                         </div>
                     </div>
                </div>
                </template>
            </div>
        </main>

        <!-- AI Assistant Sidebar -->
        <aside class="w-full lg:w-[340px] bg-background-dark/50 backdrop-blur-md border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col shrink-0 lg:h-full max-h-[150px] lg:max-h-none overflow-y-auto shadow-[inset_0_0_20px_rgba(99,102,241,0.05)]">
             <div class="p-4 border-b border-white/10 flex justify-between items-center bg-background-dark/80 backdrop-blur-md sticky top-0 z-10">
                 <div class="flex items-center gap-2">
                     <span class="relative flex h-3 w-3"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span><span class="relative inline-flex rounded-full h-3 w-3 bg-primary"></span></span>
                     <h3 class="text-white text-sm font-bold">AI 助手</h3>
                 </div>
             </div>
             <div class="flex-1 p-4 space-y-4 custom-scrollbar">
                 <div class="flex flex-col gap-2">
                     <div class="flex items-center gap-2 text-text-secondary text-xs font-bold uppercase tracking-wider mb-1">
                         <span class="material-symbols-outlined text-sm text-green-500">check_circle</span> 已完成
                     </div>
                     <div class="bg-surface-highlight/10 backdrop-blur-sm rounded-lg p-4 border border-white/10 hover:border-primary/30 hover:shadow-[0_0_15px_rgba(99,102,241,0.1)] transition-all duration-300">
                         <p class="text-text-secondary text-xs mb-2">一致性检查</p>
                         <p class="text-white text-sm mb-3">{{ data.consistency_analysis || '暂无分析数据' }}</p>
                         <div class="flex gap-2">
                             <button class="btn-xs-secondary">重新扫描</button>
                             <button class="btn-xs-primary-outline">自动补全</button>
                         </div>
                     </div>
                 </div>
             </div>
        </aside>
      </div>
    </div>
</template>

<style scoped>
</style>
