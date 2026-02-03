<script setup lang="ts">
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useProjectStore } from './src/stores/project';
import { useRouter, useRoute } from 'vue-router';
import { ViewState, RunningScenario, type BatchTask, type Volume, type ProjectMemory } from './src/types';

const projectStore = useProjectStore();
// activeBatchTasks and projectMemory are now in store
const { currentVolumes, currentProject, activeBatchTasks, projectMemory } = storeToRefs(projectStore);

const router = useRouter();
const route = useRoute();

// Methods
const changeView = (view: ViewState, scenario?: RunningScenario, extra?: any) => {
  // Update shared state in Store from extra data
  if (extra?.batchTasks) {
    activeBatchTasks.value = extra.batchTasks;
  }
  
  let routeName = 'Home';
  const query: any = {};

  switch (view) {
    case ViewState.HOME: routeName = 'Home'; break;
    case ViewState.RUNNING: 
        routeName = 'Running'; 
        if (scenario) query.scenario = scenario;
        break;
    case ViewState.WORLD: routeName = 'World'; break;
    case ViewState.OUTLINE: 
        routeName = 'Outline'; 
        if (extra?.chapterId) query.activeChapterId = extra.chapterId;
        break;
    case ViewState.WRITING: routeName = 'Writing'; break;
    case ViewState.REVIEW: routeName = 'Review'; break;
    case ViewState.MEMORY: routeName = 'Memory'; break;
    case ViewState.FINISH: routeName = 'Finish'; break;
  }

  router.push({ name: routeName, query });
};

const handleRunningComplete = async () => {
    // Current route query has scenario?
    // Or we use the active scenario from store/route?
    // Route query scenario is string.
    const scenario = route.query.scenario as RunningScenario;
    
    switch (scenario) {
        case RunningScenario.WORLD_GEN:
            changeView(ViewState.WORLD);
            break;
        case RunningScenario.OUTLINE_GEN:
            changeView(ViewState.OUTLINE);
            break;
        case RunningScenario.BATCH_GEN:
            changeView(ViewState.OUTLINE);
            break;
        case RunningScenario.CHAPTER_GEN:
            changeView(ViewState.REVIEW);
            break;
        default:
            // Fallback if scenario missing (shouldn't happen)
             changeView(ViewState.OUTLINE);
    }
};

const handleUpdateVolumes = (newVolumes: Volume[]) => {
    currentVolumes.value = newVolumes;
};

const goBack = () => {
    router.back();
};

</script>

<template>
  <div class="antialiased text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 h-screen w-screen overflow-hidden">
      <!-- Router View replaces manual v-if switching -->
      <!-- We pass common props and listen to common events -->
      <!-- 'batchTasks' prop is used by Running.vue -->
      <!-- 'volumes' prop is used by Outline.vue -->
      <!-- 'memory' prop is used by Memory.vue -->
      
      <router-view 
          @changeView="changeView" 
          @back="goBack"
          @complete="handleRunningComplete"
          @update:volumes="handleUpdateVolumes"
          :batchTasks="activeBatchTasks"
          :volumes="currentVolumes"
          :memory="projectMemory"
      />
      
  </div>
</template>
