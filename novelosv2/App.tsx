import React, { useState } from 'react';
import Home from './views/Home';
import Running from './views/Running';
import World from './views/World';
import Outline from './views/Outline';
import Writing from './views/Writing';
import Review from './views/Review';
import Memory from './views/Memory';
import Finish from './views/Finish';
import { ViewState, RunningScenario, BatchTask, Volume, ProjectMemory, Chapter, TimelineEvent, BuriedPoint } from './types';

// --- Initial Mock Data ---
const INITIAL_VOLUMES: Volume[] = [
  {
    id: 'vol1',
    title: '第一卷：觉醒',
    chapters: [
      {
        id: 'c1',
        title: '第一章：破碎的孤儿',
        wordCount: 3200,
        status: 'drafting',
        events: [
          '沈默在第13区拾荒时发现了一块加密芯片，触发了警报。',
          '公司的小队封锁了街区。沈默逃入了剧毒的下水道。',
          '在下水道深处，他听到了来自旧时代的“低语”。'
        ],
        curve: [
          { name: '开篇', value: 20 }, { name: '激励', value: 35 }, { name: '发展', value: 50 },
          { name: '高潮', value: 85 }, { name: '回落', value: 40 }, { name: '结尾', value: 30 },
        ]
      },
      {
        id: 'c2',
        title: '第二章：黑诊所',
        wordCount: 2800,
        status: 'pending',
        events: [
          '沈默带着伤来到林语的诊所。',
          '林语发现芯片由于高级加密，正在释放辐射。',
          '两人决定前往黑市寻找解码器。'
        ],
        curve: [
          { name: '开篇', value: 30 }, { name: '激励', value: 30 }, { name: '发展', value: 45 },
          { name: '高潮', value: 60 }, { name: '回落', value: 50 }, { name: '结尾', value: 40 },
        ]
      }
    ]
  }
];

const INITIAL_MEMORY: ProjectMemory = {
  timeline: [
     { id: 't1', chapterId: 'prequel', title: '第13区暴动', summary: '十年前，地下城第13区爆发了针对公司的大规模抗议，随后被武力镇压。', timestamp: '2140年' }
  ],
  buriedPoints: [
     { id: 'bp1', chapterId: 'prequel', content: '沈默的身世之谜：为何他能通过公司的DNA安检？', status: 'UNRESOLVED', importance: 'HIGH' }
  ],
  graphNodes: []
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.HOME);
  const [runningScenario, setRunningScenario] = useState<RunningScenario>(RunningScenario.WORLD_GEN);
  const [previousView, setPreviousView] = useState<ViewState>(ViewState.HOME);
  const [activeBatchTasks, setActiveBatchTasks] = useState<BatchTask[]>([]);
  
  // Lifted State
  const [volumes, setVolumes] = useState<Volume[]>(INITIAL_VOLUMES);
  const [activeChapterId, setActiveChapterId] = useState<string>('c1');
  const [projectMemory, setProjectMemory] = useState<ProjectMemory>(INITIAL_MEMORY);

  const getActiveChapter = () => {
    for (const v of volumes) {
      const c = v.chapters.find(ch => ch.id === activeChapterId);
      if (c) return c;
    }
    return null;
  };

  const changeView = (view: ViewState, scenario?: RunningScenario, extra?: any) => {
    setPreviousView(currentView);
    if (scenario) {
      setRunningScenario(scenario);
    }
    if (extra?.batchTasks) {
      setActiveBatchTasks(extra.batchTasks);
    }
    if (extra?.chapterId) {
        setActiveChapterId(extra.chapterId);
    }
    setCurrentView(view);
  };

  const handleRunningComplete = () => {
    switch (runningScenario) {
      case RunningScenario.WORLD_GEN:
        changeView(ViewState.WORLD);
        break;
      case RunningScenario.OUTLINE_GEN:
        changeView(ViewState.OUTLINE);
        break;
      case RunningScenario.BATCH_GEN:
        // Logic: Mark batched chapters as 'review_pending' and generate mock content
        const newVolumes = volumes.map(vol => ({
          ...vol,
          chapters: vol.chapters.map(ch => {
            const wasInBatch = activeBatchTasks.find(t => t.chapterId === ch.id);
            if (wasInBatch) {
              return {
                ...ch,
                status: 'review_pending' as const, // Ready for human review
                content: `(AI 生成的内容 - ${ch.title})\n\n这里是根据大纲自动生成的正文草稿。霓虹灯的残影在他的视网膜上跳动，像是一场无法醒来的高烧梦境。沈默靠在巷口的垃圾箱旁，指尖紧紧捏着那支已经熄灭的电子烟...\n\n(此处省略3000字)`,
                aiReview: {
                  score: Math.floor(Math.random() * 20) + 75,
                  summary: "策划AI：剧情推进符合预期，但情感转折略显生硬。",
                  issues: ["情感铺垫不足", "环境描写可以更细腻"]
                }
              };
            }
            return ch;
          })
        }));
        setVolumes(newVolumes);
        // Go back to outline to let user select which one to review
        changeView(ViewState.OUTLINE);
        break;
      case RunningScenario.CHAPTER_GEN:
        // Single chapter generation
        changeView(ViewState.REVIEW);
        break;
    }
  };

  // Mock function to simulate AI extracting memory from chapter
  const handleFinalizeChapter = (chapter: Chapter) => {
      // 1. Update Chapter Status
      const newVolumes = volumes.map(vol => ({
          ...vol,
          chapters: vol.chapters.map(c => c.id === chapter.id ? { ...c, status: 'completed' as const } : c)
      }));
      setVolumes(newVolumes);

      // 2. Extract Memory (Mock AI Analysis)
      const newEvent: TimelineEvent = {
          id: Date.now().toString(),
          chapterId: chapter.id,
          title: chapter.title,
          summary: chapter.aiReview?.summary || "主角经历了一系列冒险...",
          timestamp: '2150年 冬'
      };

      const newBuriedPoint: BuriedPoint = {
          id: `bp-${Date.now()}`,
          chapterId: chapter.id,
          content: `(来自${chapter.title}) 未解释的神秘信号源，似乎指向旧城区地下深处。`,
          status: 'UNRESOLVED',
          importance: 'MEDIUM'
      };

      setProjectMemory(prev => ({
          ...prev,
          timeline: [...prev.timeline, newEvent],
          buriedPoints: [...prev.buriedPoints, newBuriedPoint]
      }));

      // 3. Navigate back to Outline or Memory
      changeView(ViewState.OUTLINE);
  };

  const updateVolumes = (newVolumes: Volume[]) => {
      setVolumes(newVolumes);
  };

  const goBack = () => {
      switch (currentView) {
          case ViewState.RUNNING:
              setCurrentView(previousView);
              break;
          case ViewState.WORLD:
              setCurrentView(ViewState.HOME);
              break;
          case ViewState.OUTLINE:
              setCurrentView(ViewState.WORLD);
              break;
          case ViewState.REVIEW:
              setCurrentView(ViewState.OUTLINE); 
              break;
          case ViewState.WRITING:
              setCurrentView(ViewState.OUTLINE);
              break;
          case ViewState.MEMORY:
              setCurrentView(previousView);
              break;
          case ViewState.FINISH:
              setCurrentView(ViewState.HOME);
              break;
          default:
              setCurrentView(ViewState.HOME);
      }
  };

  return (
    <div className="antialiased text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 h-screen w-screen overflow-hidden">
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        
        {currentView === ViewState.HOME && <Home changeView={changeView} />}
        {currentView === ViewState.RUNNING && (
          <Running 
            scenario={runningScenario} 
            onComplete={handleRunningComplete} 
            onBack={goBack} 
            batchTasks={activeBatchTasks}
          />
        )}
        {currentView === ViewState.WORLD && <World changeView={changeView} onBack={goBack} />}
        {currentView === ViewState.OUTLINE && (
            <Outline 
                changeView={changeView} 
                onBack={goBack} 
                volumes={volumes} 
                setVolumes={updateVolumes}
                activeChapterId={activeChapterId}
                setActiveChapterId={setActiveChapterId}
            />
        )}
        {currentView === ViewState.WRITING && <Writing changeView={changeView} onBack={goBack} chapter={getActiveChapter()} />}
        {currentView === ViewState.REVIEW && (
            <Review 
                changeView={changeView} 
                onBack={goBack} 
                chapter={getActiveChapter()} 
                onFinalize={handleFinalizeChapter}
            />
        )}
        {currentView === ViewState.MEMORY && <Memory onBack={goBack} memory={projectMemory} />}
        {currentView === ViewState.FINISH && <Finish onBack={goBack} changeView={changeView} />}
    </div>
  );
};

export default App;