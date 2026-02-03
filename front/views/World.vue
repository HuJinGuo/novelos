<script setup lang="ts">
import { ref, reactive } from 'vue';
import { ViewState, RunningScenario, type WorldData, type Location, type Character, type CoreSettings } from '../src/types';
import { useProjectStore } from '../src/stores/project';
import { storeToRefs } from 'pinia';

const emit = defineEmits<{
  (e: 'changeView', view: ViewState, scenario?: RunningScenario): void;
  (e: 'back'): void;
}>();

// --- Types ---

type SelectionType = 'CORE' | 'GEO' | 'ORG' | 'ITEM' | 'CHAR';

// --- Initial Data ---
const INITIAL_DATA: WorldData = {
  core: {
    title: "深渊回响",
    theme: "反乌托邦 / 赛博朋克",
    logline: "在被数据侵蚀的地下城中，一名底层拾荒者试图寻找旧世界的真相。",
    world_rules: [
      "义体改造超过50%会导致精神异变（赛博精神病）。",
      "纯种人类拥有名为“灵视”的潜能。",
      "所有的科技都基于挖掘出的史前文明遗物。"
    ],
    power_hierarchy: [
      "拾荒者 / 无档案者 (底层)",
      "非法技师 / 雇佣兵",
      "公司职员 / 市民",
      "公司高管 / 觉醒者",
      "董事会 / 深渊行者 (顶层)"
    ],
    currency: "能量电池 / 信用点"
  },
  geography: [
    { id: 'loc1', name: "地下城第13区", type: "贫民窟", desc: "充斥着黑市、非法诊所和帮派。终年不见阳光，空气潮湿，充满机油味。" },
    { id: 'loc2', name: "上城区·云端", type: "富人区", desc: "悬浮在空中的富人区，拥有人造阳光和纯净空气。" }
  ],
  organizations: [
    { id: 'org1', name: "泰坦重工", type: "巨型企业", allegiance: "Rival", desc: "垄断了能源与军工产业的庞然大物，维持着地下城的残酷秩序。" },
    { id: 'org2', name: "霓虹反抗军", type: "非法组织", allegiance: "Ally", desc: "试图推翻公司统治的地下武装。" }
  ],
  key_items: [
    { id: 'item1', name: "深渊密钥", type: "数据芯片", owner_id: "1", function: "能够开启史前遗迹的唯一钥匙。" }
  ],
  characters: [
    {
      id: '1',
      name: "沈默",
      role: "PROTAGONIST",
      avatar_keywords: "cyberpunk scaly male, hood, dark eyes",
      archetype: "流浪黑客 / 拾荒者",
      background: "旧时代的孤儿，在新世界的废墟中寻找真相。",
      goal: "找到关于身世的真相",
      personality_tags: ["冷静", "多疑", "技术宅"],
      skills: ["黑客技术", "机械维修", "潜行"]
    }
  ],
  consistency_analysis: "设定基本完善，需补充中层阶级的描述。"
};

const projectStore = useProjectStore();
const { worldSettings } = storeToRefs(projectStore);

// 优先使用 store 中的世界观数据，如果没有则使用默认数据
const data = ref<WorldData>(worldSettings.value || INITIAL_DATA);

// 监听 store 中的世界观数据变化
import { watchEffect, computed } from 'vue';

watchEffect(() => {
    if (worldSettings.value) {
        console.log('[World.vue] 从 store 加载世界观数据:', worldSettings.value);
        data.value = worldSettings.value;
    } else {
        console.log('[World.vue] 使用默认世界观数据');
    }
});

const selection = ref<{type: SelectionType, id?: string}>({type: 'CHAR', id: data.value.characters[0]?.id || '1'});

// --- Handlers ---
const addLocation = () => {
    const newLoc: Location = { id: Date.now().toString(), name: "新地点", type: "区域", desc: "描述..." };
    data.value.geography.push(newLoc);
};

const deleteLocation = (id: string) => {
    data.value.geography = data.value.geography.filter(g => g.id !== id);
};

const addOrganization = () => {
    data.value.organizations.push({ id: Date.now().toString(), name: "新组织", type: "类型", allegiance: "Neutral", desc: "描述..." });
};

const deleteOrganization = (id: string) => {
    data.value.organizations = data.value.organizations.filter(g => g.id !== id);
};

const addKeyItem = () => {
    data.value.key_items.push({ id: Date.now().toString(), name: "新物品", type: "类型", owner_id: "", function: "作用..." });
};

const deleteKeyItem = (id: string) => {
    data.value.key_items = data.value.key_items.filter(g => g.id !== id);
};

// --- View Actions ---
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
         <div class="flex gap-2">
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
                    <span class="ml-auto text-[10px] px-1.5 py-0.5 rounded font-bold"
                        :class="char.role === '主角' ? 'bg-primary text-white' : 'bg-surface-highlight text-text-secondary'">
                      {{ char.role }}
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

              <!-- Organizations Item -->
              <div 
                @click="selection = {type: 'ORG'}"
                class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 transition-colors"
                :class="selection.type === 'ORG' ? 'bg-primary/20 text-white' : 'hover:bg-surface-highlight/50 text-text-secondary hover:text-white'"
              >
                <div class="flex items-center gap-3">
                  <span class="material-symbols-outlined" :class="selection.type === 'ORG' ? 'text-primary' : ''">corporate_fare</span>
                  <span class="text-sm font-medium">组织势力</span>
                </div>
              </div>

              <!-- Key Items Item -->
              <div 
                @click="selection = {type: 'ITEM'}"
                class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 transition-colors"
                :class="selection.type === 'ITEM' ? 'bg-primary/20 text-white' : 'hover:bg-surface-highlight/50 text-text-secondary hover:text-white'"
              >
                <div class="flex items-center gap-3">
                  <span class="material-symbols-outlined" :class="selection.type === 'ITEM' ? 'text-primary' : ''">diamond</span>
                  <span class="text-sm font-medium">关键物品</span>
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
                <div class="flex justify-between items-end mb-8 border-b border-white/10 pb-6">
                   <input 
                      v-model="data.core.title"
                      class="bg-transparent text-3xl md:text-4xl font-black text-white w-full focus:outline-none focus:ring-0 placeholder-text-secondary/30 mb-2"
                      placeholder="世界名称"
                   />
                   <div class="flex items-center gap-4 text-text-secondary">
                       <div class="flex items-center gap-2 flex-1">
                           <span class="material-symbols-outlined text-sm">style</span>
                           <input 
                              v-model="data.core.theme"
                              class="bg-transparent text-sm w-full focus:outline-none text-primary font-bold"
                              placeholder="题材风格"
                           />
                       </div>
                       <div class="flex items-center gap-2 flex-1 border-l border-surface-highlight pl-4">
                           <span class="material-symbols-outlined text-sm">monetization_on</span>
                           <input 
                              v-model="data.core.currency"
                              class="bg-transparent text-sm w-full focus:outline-none text-white"
                              placeholder="通用货币/资源"
                           />
                       </div>
                   </div>
                </div>
                
                <div class="space-y-6">
                   <!-- Logline -->
                   <div class="bg-surface-dark/80 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-primary/50 hover:shadow-[0_0_20px_rgba(99,102,241,0.15)] transition-all duration-300 focus-within:border-primary/50 focus-within:shadow-[0_0_25px_rgba(99,102,241,0.2)] group">
                       <div class="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-surface-highlight/30 to-surface-highlight/10 flex justify-between items-center">
                           <div class="flex items-center gap-2">
                               <span class="material-symbols-outlined text-primary">campaign</span>
                               <h3 class="text-white font-bold text-lg">一句话梗概 (Logline)</h3>
                           </div>
                       </div>
                       <div class="p-6">
                           <textarea 
                              v-model="data.core.logline"
                              class="w-full bg-surface-highlight/10 backdrop-blur-sm border border-white/10 rounded-lg text-gray-300 text-base leading-relaxed focus:outline-none focus:border-primary/50 focus:bg-surface-highlight/20 min-h-[80px] p-4 resize-none custom-scrollbar transition-all duration-200"
                              placeholder="一句话描述这个故事的核心冲突..."
                           />
                       </div>
                   </div>
                   
                   <!-- World Rules (List) -->
                   <div class="section-card">
                       <div class="section-header">
                           <div class="flex items-center gap-2">
                               <span class="material-symbols-outlined text-primary">gavel</span>
                               <h3 class="text-white font-bold text-lg">底层法则</h3>
                           </div>
                           <button @click="data.core.world_rules.push('')" class="text-primary hover:text-white text-xs flex items-center gap-1 bg-surface-highlight/50 hover:bg-surface-highlight px-2 py-1 rounded transition-all duration-200 hover:scale-105">
                               <span class="material-symbols-outlined text-[14px]">add</span> 添加
                           </button>
                       </div>
                       <div class="p-4 space-y-2">
                           <div v-for="(rule, idx) in data.core.world_rules" :key="idx" class="flex items-center gap-2 group/entry">
                               <span class="text-text-secondary text-xs w-6">{{ idx + 1 }}</span>
                               <input 
                                  v-model="data.core.world_rules[idx]"
                                  class="flex-1 bg-surface-highlight/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:bg-surface-highlight/20 transition-colors"
                                  placeholder="输入一条法则..."
                               />
                               <button @click="data.core.world_rules.splice(idx, 1)" class="opacity-0 group-hover/entry:opacity-100 text-text-secondary hover:text-red-500">
                                   <span class="material-symbols-outlined text-sm">close</span>
                               </button>
                           </div>
                       </div>
                   </div> 

                   <!-- Power Hierarchy (List) -->
                   <div class="section-card">
                       <div class="section-header">
                           <div class="flex items-center gap-2">
                               <span class="material-symbols-outlined text-primary">stairs</span>
                               <h3 class="text-white font-bold text-lg">等级 / 阶层体系</h3>
                           </div>
                           <button @click="data.core.power_hierarchy.push('')" class="text-primary hover:text-white text-xs flex items-center gap-1 bg-surface-highlight px-2 py-1 rounded">
                               <span class="material-symbols-outlined text-[14px]">add</span> 添加
                           </button>
                       </div>
                       <div class="section-list-body">
                           <div v-for="(level, idx) in data.core.power_hierarchy" :key="idx" class="flex items-center gap-2 group/entry">
                               <span class="text-text-secondary text-xs w-20 text-right">Tier {{ idx + 1 }}</span>
                               <input 
                                  v-model="data.core.power_hierarchy[idx]"
                                  class="w-full bg-surface-highlight/10 backdrop-blur-sm border border-white/10 rounded-lg text-white text-base px-4 py-2 focus:outline-none focus:border-primary/50 focus:bg-surface-highlight/20 transition-all duration-200"
                                  placeholder="输入阶层名称..."
                               />
                               <button @click="data.core.power_hierarchy.splice(idx, 1)" class="opacity-0 group-hover/entry:opacity-100 text-text-secondary hover:text-red-500">
                                   <span class="material-symbols-outlined text-sm">close</span>
                               </button>
                           </div>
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
                               v-model="loc.type"
                               class="bg-primary/10 text-xs font-bold text-primary px-3 py-1 rounded-full inline-block focus:outline-none border border-primary/30"
                               placeholder="类型"
                            />
                        </div>
                        <div class="p-6">
                            <textarea 
                               v-model="loc.desc"
                               class="w-full bg-transparent text-gray-300 text-sm leading-relaxed focus:outline-none min-h-[80px] resize-none custom-scrollbar"
                               placeholder="描述该地点的地貌、气候和人文特征..."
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

            <!-- Organization Content -->
            <div v-else-if="selection.type === 'ORG'" class="w-full max-w-4xl px-6 md:px-8 py-10 pb-32 animate-fade-in">
                <div class="breadcrumb">
                    <span>世界观</span> <span class="material-symbols-outlined text-[10px]">chevron_right</span> <span class="text-white">组织势力</span>
                </div>
                <div class="page-title-row">
                   <h1 class="text-3xl md:text-4xl font-black text-white">组织架构</h1>
                   <button @click="addOrganization" class="flex items-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 rounded-lg px-4 py-2 text-sm font-bold transition-colors">
                      <span class="material-symbols-outlined text-lg">add_circle</span> 新增
                   </button>
                </div>
                 <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div v-for="org in data.organizations" :key="org.id" class="bg-surface-dark/80 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-primary/30 hover:shadow-[0_0_20px_rgba(99,102,241,0.1)] transition-all duration-300 group relative">
                        <div class="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-surface-highlight/30 to-surface-highlight/10">
                            <div class="flex gap-3 items-center mb-3">
                                <input 
                                   v-model="org.name"
                                   class="bg-transparent text-xl font-bold text-white flex-1 focus:outline-none"
                                   placeholder="组织名称"
                                />
                                <select v-model="org.allegiance" class="bg-surface-highlight/50 text-xs text-white rounded-full px-3 py-1 outline-none border border-white/10 hover:border-primary/50 transition-colors">
                                    <option value="Ally">盟友</option>
                                    <option value="Rival">敌对</option>
                                    <option value="Neutral">中立</option>
                                </select>
                            </div>
                            <input 
                               v-model="org.type"
                               class="bg-primary/10 text-xs font-bold text-primary px-3 py-1 rounded-full inline-block focus:outline-none border border-primary/30"
                               placeholder="类型"
                            />
                        </div>
                        <div class="p-6">
                            <textarea 
                               v-model="org.desc"
                               class="w-full bg-transparent text-gray-300 text-sm leading-relaxed focus:outline-none min-h-[80px] resize-none custom-scrollbar"
                               placeholder="描述该组织的宗旨和影响力..."
                            />
                        </div>
                        <button 
                           @click="deleteOrganization(org.id)"
                           class="absolute top-4 right-4 opacity-0 text-text-secondary hover:text-red-400 transition-all p-2 group-hover:opacity-100 bg-surface-dark/80 rounded-lg"
                        >
                            <span class="material-symbols-outlined text-lg">delete</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Key Items Content -->
            <div v-else-if="selection.type === 'ITEM'" class="w-full max-w-4xl px-6 md:px-8 py-10 pb-32 animate-fade-in">
                <div class="breadcrumb">
                    <span>世界观</span> <span class="material-symbols-outlined text-[10px]">chevron_right</span> <span class="text-white">关键物品</span>
                </div>
                <div class="page-title-row">
                   <h1 class="text-3xl md:text-4xl font-black text-white">关键物品</h1>
                   <button @click="addKeyItem" class="flex items-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 rounded-lg px-4 py-2 text-sm font-bold transition-colors">
                      <span class="material-symbols-outlined text-lg">add_circle</span> 新增
                   </button>
                </div>
                 <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div v-for="item in data.key_items" :key="item.id" class="bg-surface-dark/80 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-primary/30 hover:shadow-[0_0_20px_rgba(99,102,241,0.1)] transition-all duration-300 group relative">
                        <div class="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-surface-highlight/30 to-surface-highlight/10">
                            <input 
                               v-model="item.name"
                               class="bg-transparent text-xl font-bold text-white w-full focus:outline-none mb-3"
                               placeholder="物品名称"
                            />
                            <input 
                               v-model="item.type"
                               class="bg-primary/10 text-xs font-bold text-primary px-3 py-1 rounded-full inline-block focus:outline-none border border-primary/30"
                               placeholder="类型"
                            />
                        </div>
                        <div class="p-6">
                            <textarea 
                               v-model="item.function"
                               class="w-full bg-transparent text-gray-300 text-sm leading-relaxed focus:outline-none min-h-[80px] resize-none custom-scrollbar"
                               placeholder="描述该物品的功能或剧情作用..."
                            />
                        </div>
                        <button 
                           @click="deleteKeyItem(item.id)"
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
                     <div class="breadcrumb">
                         <span>世界观</span> <span class="material-symbols-outlined text-[10px]">chevron_right</span>
                         <span>角色</span> <span class="material-symbols-outlined text-[10px]">chevron_right</span>
                         <span class="text-white">{{ char.name }}</span>
                     </div>
    
                     <!-- Header -->
                     <div class="flex flex-col md:flex-row justify-between items-start mb-10 border-b border-surface-highlight pb-6 gap-6">
                         <div class="flex flex-col sm:flex-row gap-6 w-full">
                             <div class="bg-center bg-no-repeat bg-cover rounded-xl w-24 h-32 shadow-lg border-2 border-white/10 hover:border-primary/50 shrink-0 mx-auto sm:mx-0 relative transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(99,102,241,0.3)]">
                                <div class="w-full h-full bg-surface-dark/50 flex items-center justify-center text-xs text-secondary p-1 text-center overflow-hidden">
                                     <span class="text-[10px] text-white/50">{{ char.avatar_keywords || 'No Prompt' }}</span>
                                </div>
                             </div>
                             <div class="flex flex-col pt-1 w-full">
                                 <div class="flex flex-wrap items-center gap-3 mb-2">
                                     <input 
                                        v-model="char.name"
                                        class="bg-transparent text-3xl md:text-4xl font-black text-white w-auto focus:outline-none border-b border-transparent hover:border-surface-highlight focus:border-primary transition-colors max-w-full md:max-w-[300px]" 
                                     />
                                     <input 
                                        v-model="char.role"
                                        class="px-2 py-0.5 rounded text-xs font-bold bg-primary/20 text-primary border border-primary/30 w-24 text-center focus:outline-none" 
                                     />
                                 </div>
                                 <input 
                                    v-model="char.archetype"
                                    class="bg-transparent text-text-secondary text-sm font-bold w-full focus:outline-none mb-1"
                                    placeholder="角色原型 (如: 流浪黑客)"
                                 />
                                 <textarea 
                                    v-model="char.goal"
                                    class="bg-transparent text-text-secondary/80 text-xs italic leading-relaxed w-full focus:outline-none resize-none h-10"
                                    placeholder="核心诉求..."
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
                                @click="changeView(ViewState.RUNNING, RunningScenario.OUTLINE_GEN)" 
                                class="flex-1 md:flex-none flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white text-sm font-bold px-6 py-2 rounded-lg transition-colors shadow-glow hover:shadow-lg"
                             >
                                <span class="material-symbols-outlined text-lg">check_circle</span> 
                                生成大纲
                             </button>
                         </div>
                     </div>
    
                     <!-- Sections -->
                     <div class="space-y-6">
                         <div class="section-card">
                             <div class="section-header">
                                 <div class="flex items-center gap-2">
                                     <span class="material-symbols-outlined text-primary">fingerprint</span>
                                     <h3 class="text-white font-bold text-lg">背景故事</h3>
                                 </div>
                             </div>
                             <div class="p-6">
                                 <textarea 
                                    v-model="char.background"
                                    class="w-full bg-surface-highlight/10 backdrop-blur-sm border border-white/10 rounded-lg text-gray-300 text-base leading-relaxed focus:outline-none focus:border-primary/50 focus:bg-surface-highlight/20 min-h-[100px] p-4 resize-none custom-scrollbar transition-all duration-200"
                                    placeholder="输入角色的详细背景故事..."
                                 />
                             </div>
                         </div>
                         <!-- Personality and Skills -->
                         <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <!-- Personality -->
                              <div class="bg-surface-dark/80 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-primary/30 transition-all duration-300">
                                  <div class="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-surface-highlight/30 to-surface-highlight/10 flex justify-between items-center">
                                      <div class="flex items-center gap-2">
                                          <span class="material-symbols-outlined text-primary text-xl">psychology</span>
                                          <h3 class="text-white font-bold text-base">性格标签</h3>
                                      </div>
                                      <button @click="char.personality_tags.push('')" class="text-primary hover:text-white text-xs flex items-center justify-center size-7 bg-surface-highlight/50 hover:bg-surface-highlight rounded-full transition-all duration-200 hover:scale-110">
                                        <span class="material-symbols-outlined text-[16px]">add</span>
                                      </button>
                                  </div>
                                  <div class="p-6">
                                       <div class="flex flex-wrap gap-2">
                                           <div v-for="(tag, i) in char.personality_tags" :key="i" class="flex items-center bg-surface-highlight/80 backdrop-blur-sm rounded-full px-3 py-1.5 text-sm border border-white/10 hover:border-primary/50 hover:bg-surface-highlight transition-all duration-200 hover:scale-105">
                                               <input v-model="char.personality_tags[i]" class="bg-transparent w-16 focus:w-24 focus:outline-none text-center text-white" />
                                               <button @click="char.personality_tags.splice(i, 1)" class="ml-1 text-text-secondary hover:text-red-400 transition-colors">×</button>
                                           </div>
                                       </div>
                                  </div>
                             </div>
                                                          <!-- Skills -->
                               <div class="bg-surface-dark/80 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-primary/30 transition-all duration-300">
                                  <div class="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-surface-highlight/30 to-surface-highlight/10 flex justify-between items-center">
                                      <div class="flex items-center gap-2">
                                          <span class="material-symbols-outlined text-primary text-xl">handyman</span>
                                          <h3 class="text-white font-bold text-base">技能特长</h3>
                                      </div>
                                      <button @click="char.skills.push('')" class="text-primary hover:text-white text-xs flex items-center justify-center size-7 bg-surface-highlight/50 hover:bg-surface-highlight rounded-full transition-all duration-200 hover:scale-110">
                                        <span class="material-symbols-outlined text-[16px]">add</span>
                                      </button>
                                  </div>
                                  <div class="p-6">
                                       <div class="flex flex-wrap gap-2">
                                           <div v-for="(skill, i) in char.skills" :key="i" class="flex items-center bg-surface-highlight/80 backdrop-blur-sm rounded-full px-3 py-1.5 text-sm border border-white/10 hover:border-primary/50 hover:bg-surface-highlight transition-all duration-200 hover:scale-105">
                                               <input v-model="char.skills[i]" class="bg-transparent w-16 focus:w-24 focus:outline-none text-center text-white" />
                                               <button @click="char.skills.splice(i, 1)" class="ml-1 text-text-secondary hover:text-red-400 transition-colors">×</button>
                                           </div>
                                       </div>
                                  </div>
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
