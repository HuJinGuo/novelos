import React, { useEffect, useState } from 'react';
import { ViewState, RunningScenario, BatchTask } from '../types';
import { TERMINAL_LOGS } from '../constants';

interface RunningProps {
  scenario: RunningScenario;
  onComplete: () => void;
  onBack: () => void;
  batchTasks?: BatchTask[]; // Optional queue for batch generation
}

const Running: React.FC<RunningProps> = ({ scenario, onComplete, onBack, batchTasks = [] }) => {
  const [progress, setProgress] = useState(0);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);

  useEffect(() => {
    const isBatch = scenario === RunningScenario.BATCH_GEN && batchTasks.length > 0;
    const step = isBatch ? (100 / batchTasks.length) : 0.5;
    
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 800);
          return 100;
        }
        
        const nextProgress = prev + (isBatch ? 0.2 : 0.5);
        
        // Update current task index based on progress
        if (isBatch) {
          const newIdx = Math.min(
            Math.floor((nextProgress / 100) * batchTasks.length),
            batchTasks.length - 1
          );
          if (newIdx !== currentTaskIndex) setCurrentTaskIndex(newIdx);
        }
        
        return nextProgress;
      });
    }, 40);
    return () => clearInterval(timer);
  }, [onComplete, scenario, batchTasks.length]);

  const getTitle = () => {
    switch (scenario) {
      case RunningScenario.WORLD_GEN: return "正在生成世界观系统...";
      case RunningScenario.OUTLINE_GEN: return "正在构建叙事大纲架构...";
      case RunningScenario.CHAPTER_GEN: return "正在撰写当前章节内容...";
      case RunningScenario.BATCH_GEN: return `批量生成中: 第 ${currentTaskIndex + 1}/${batchTasks.length} 章`;
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-background-dark text-white font-display overflow-hidden">
      <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-surface-highlight bg-background-dark z-20 shrink-0">
        <div className="flex items-center gap-4">
           <button onClick={onBack} className="text-text-secondary hover:text-white flex items-center gap-1">
             <span className="material-symbols-outlined">arrow_back</span>
             <span className="text-sm hidden sm:inline">中断任务</span>
           </button>
           <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-3xl">terminal</span>
              <h2 className="text-lg font-bold">代理集群控制器</h2>
           </div>
        </div>
        <div className="flex items-center gap-3">
             <div className="text-[10px] bg-green-500/10 text-green-500 px-2 py-1 rounded border border-green-500/20 font-mono hidden sm:block">NODE_CLUSTER_ACTIVE</div>
             <button onClick={onComplete} className="text-xs bg-surface-highlight px-3 py-1.5 rounded-lg hover:text-primary transition-colors">跳过演示</button>
        </div>
      </header>

      <main className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden relative">
        {/* Progress Display */}
        <div className="bg-surface-dark border border-surface-highlight rounded-2xl p-6 mb-6 shadow-2xl relative overflow-hidden shrink-0">
             <div className="flex flex-col sm:flex-row justify-between sm:items-end mb-4 relative z-10 gap-2 sm:gap-0">
                 <div>
                    <h1 className="text-xl md:text-2xl font-black mb-1">{getTitle()}</h1>
                    <p className="text-text-secondary text-sm">
                        {scenario === RunningScenario.BATCH_GEN 
                            ? `正在处理章节: ${batchTasks[currentTaskIndex]?.title || '...'}`
                            : 'AI 代理正在根据预设参数进行多线程协同计算...'}
                    </p>
                 </div>
                 <div className="text-right">
                     <span className="text-4xl font-black text-primary">{Math.floor(progress)}<span className="text-lg">%</span></span>
                 </div>
             </div>
             <div className="h-2 bg-surface-highlight rounded-full w-full overflow-hidden relative">
                  <div className="h-full bg-gradient-to-r from-primary to-accent shadow-glow transition-all duration-300" style={{ width: `${progress}%` }}></div>
             </div>
        </div>

        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 flex-1 min-h-0">
            {/* Task Queue Column */}
            <div className="lg:col-span-4 bg-surface-dark border border-surface-highlight rounded-2xl flex flex-col overflow-hidden shadow-xl max-h-[200px] lg:max-h-none shrink-0 lg:shrink">
                 <div className="p-4 border-b border-surface-highlight bg-surface-highlight/10 flex justify-between items-center sticky top-0">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">reorder</span> 任务队列
                    </h3>
                 </div>
                 <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                     {scenario === RunningScenario.BATCH_GEN ? (
                         batchTasks.map((task, idx) => (
                             <div key={task.chapterId} className={`p-3 rounded-xl border transition-all ${
                                 idx === currentTaskIndex 
                                 ? 'bg-primary/10 border-primary/50' 
                                 : idx < currentTaskIndex ? 'bg-surface-highlight/20 border-transparent opacity-50' : 'bg-surface-highlight/5 border-surface-highlight'
                             }`}>
                                 <div className="flex justify-between items-center">
                                     <span className="text-sm font-medium truncate">{task.title}</span>
                                     {idx === currentTaskIndex ? (
                                         <span className="animate-spin material-symbols-outlined text-primary text-sm">sync</span>
                                     ) : idx < currentTaskIndex ? (
                                         <span className="material-symbols-outlined text-green-500 text-sm">check_circle</span>
                                     ) : (
                                         <span className="text-[10px] text-text-secondary">等待中</span>
                                     )}
                                 </div>
                             </div>
                         ))
                     ) : (
                         <div className="h-full flex flex-col items-center justify-center text-text-secondary opacity-30 italic text-sm py-4 lg:py-0">
                             <span className="material-symbols-outlined text-3xl mb-2">layers</span>
                             单一指令执行中...
                         </div>
                     )}
                 </div>
            </div>

            {/* Terminal Column */}
            <div className="lg:col-span-8 bg-[#08070e] border border-surface-highlight rounded-2xl flex flex-col overflow-hidden shadow-2xl relative min-h-0 flex-1">
                 <div className="px-5 py-3 border-b border-surface-highlight/20 flex items-center justify-between bg-black/40">
                    <div className="flex gap-1.5">
                        <div className="size-2.5 rounded-full bg-red-500/20"></div>
                        <div className="size-2.5 rounded-full bg-yellow-500/20"></div>
                        <div className="size-2.5 rounded-full bg-green-500/20"></div>
                    </div>
                    <span className="text-[10px] font-mono text-text-secondary">LLM_CORE_ORCHESTRATOR_V2</span>
                 </div>
                 <div className="flex-1 p-6 font-mono text-sm overflow-y-auto custom-scrollbar">
                      <div className="space-y-4">
                          {TERMINAL_LOGS.map((log, i) => (
                              <div key={i} className="flex gap-4 animate-fade-in" style={{ animationDelay: `${i * 0.2}s` }}>
                                  <span className="text-text-secondary/40 shrink-0">{log.time}</span>
                                  <span className={log.type === 'WARN' ? 'text-warning' : log.type === 'SYS' ? 'text-accent' : 'text-primary'}>[{log.type}]</span>
                                  <p className="text-gray-400">{log.msg}</p>
                              </div>
                          ))}
                          <div className="pt-4 border-t border-white/5">
                               <p className="text-white">>> 系统正在分析章节权重与情感平衡...</p>
                               <p className="text-primary mt-2">>> [AI 润色代理] 已介入：正在优化第 {currentTaskIndex + 1} 章的悬疑转折点。</p>
                               <div className="mt-4 flex gap-1">
                                   <span className="text-accent">█</span>
                                   <span className="animate-cursor-blink text-accent">_</span>
                               </div>
                          </div>
                      </div>
                 </div>
            </div>
        </div>
      </main>
    </div>
  );
};

export default Running;
