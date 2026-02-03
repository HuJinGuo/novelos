import React, { useState } from 'react';
import { ViewState, RunningScenario, BatchTask, Volume } from '../types';
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface OutlineProps {
  changeView: (view: ViewState, scenario?: RunningScenario, extra?: any) => void;
  onBack: () => void;
  volumes: Volume[];
  setVolumes: (v: Volume[]) => void;
  activeChapterId: string;
  setActiveChapterId: (id: string) => void;
}

const Outline: React.FC<OutlineProps> = ({ changeView, onBack, volumes, setVolumes, activeChapterId, setActiveChapterId }) => {
  const [collapsedVolumes, setCollapsedVolumes] = useState<Set<string>>(new Set());
  const [selectedForBatch, setSelectedForBatch] = useState<Set<string>>(new Set());

  // --- Helpers ---
  const findActiveChapter = () => {
    for (const vol of volumes) {
      const chapter = vol.chapters.find(c => c.id === activeChapterId);
      if (chapter) return { vol, chapter };
    }
    return null;
  };

  const activeData = findActiveChapter();

  // --- Updates ---
  const updateChapterTitle = (newTitle: string) => {
    if (!activeData) return;
    setVolumes(volumes.map(v => 
      v.id === activeData.vol.id 
        ? { ...v, chapters: v.chapters.map(c => c.id === activeChapterId ? { ...c, title: newTitle } : c) }
        : v
    ));
  };

  const updateWordCount = (count: string) => {
    if (!activeData) return;
    setVolumes(volumes.map(v => 
      v.id === activeData.vol.id 
        ? { ...v, chapters: v.chapters.map(c => c.id === activeChapterId ? { ...c, wordCount: parseInt(count) || 0 } : c) }
        : v
    ));
  };

  const updateEvent = (index: number, text: string) => {
    if (!activeData) return;
    const newEvents = [...activeData.chapter.events];
    newEvents[index] = text;
    setVolumes(volumes.map(v => 
      v.id === activeData.vol.id 
        ? { ...v, chapters: v.chapters.map(c => c.id === activeChapterId ? { ...c, events: newEvents } : c) }
        : v
    ));
  };

  const addEvent = () => {
    if (!activeData) return;
    setVolumes(volumes.map(v => 
      v.id === activeData.vol.id 
        ? { ...v, chapters: v.chapters.map(c => c.id === activeChapterId ? { ...c, events: [...c.events, ''] } : c) }
        : v
    ));
  };

  const removeEvent = (index: number) => {
    if (!activeData) return;
    setVolumes(volumes.map(v => 
      v.id === activeData.vol.id 
        ? { ...v, chapters: v.chapters.map(c => c.id === activeChapterId ? { ...c, events: activeData.chapter.events.filter((_, i) => i !== index) } : c) }
        : v
    ));
  };

  const updateCurve = (index: number, value: number) => {
    if (!activeData) return;
    const newCurve = [...activeData.chapter.curve];
    newCurve[index] = { ...newCurve[index], value };
    setVolumes(volumes.map(v => 
      v.id === activeData.vol.id 
        ? { ...v, chapters: v.chapters.map(c => c.id === activeChapterId ? { ...c, curve: newCurve } : c) }
        : v
    ));
  };

  const addNewChapter = (volId: string) => {
    const newId = Date.now().toString();
    setVolumes(volumes.map(v => 
      v.id === volId 
      ? { ...v, chapters: [...v.chapters, {
          id: newId,
          title: '未命名章节',
          wordCount: 3000,
          status: 'pending',
          events: [],
          curve: [
            { name: '开篇', value: 20 }, { name: '激励', value: 30 }, { name: '发展', value: 40 },
            { name: '高潮', value: 70 }, { name: '回落', value: 40 }, { name: '结尾', value: 30 },
          ]
        }] }
      : v
    ));
    setActiveChapterId(newId);
  };

  const toggleVolume = (volId: string) => {
    const newSet = new Set(collapsedVolumes);
    if (newSet.has(volId)) newSet.delete(volId);
    else newSet.add(volId);
    setCollapsedVolumes(newSet);
  };

  const toggleSelectForBatch = (chapterId: string) => {
    const newSet = new Set(selectedForBatch);
    if (newSet.has(chapterId)) newSet.delete(chapterId);
    else newSet.add(chapterId);
    setSelectedForBatch(newSet);
  };

  const startBatchGen = () => {
    if (selectedForBatch.size === 0) return;
    
    const tasks: BatchTask[] = [];
    volumes.forEach(v => {
      v.chapters.forEach(c => {
        if (selectedForBatch.has(c.id)) {
          tasks.push({ chapterId: c.id, title: c.title, status: 'WAITING' });
        }
      });
    });
    
    // Pass tasks via extra param
    changeView(ViewState.RUNNING, RunningScenario.BATCH_GEN, { batchTasks: tasks });
  };

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'completed': return 'text-green-500';
          case 'review_pending': return 'text-warning';
          case 'drafting': return 'text-primary';
          default: return 'text-text-secondary';
      }
  };
  
  const getStatusIcon = (status: string) => {
      switch(status) {
          case 'completed': return 'verified';
          case 'review_pending': return 'rate_review'; // Important: Visual cue for review
          case 'drafting': return 'edit_note';
          default: return 'radio_button_unchecked';
      }
  };

  // --- Render ---
  return (
    <div className="flex flex-col h-screen w-full bg-background-dark text-white font-display overflow-hidden">
      <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-surface-highlight bg-background-dark shrink-0 z-20 shadow-lg">
         <div className="flex items-center gap-4">
             <button onClick={onBack} className="text-text-secondary hover:text-white flex items-center gap-1">
                <span className="material-symbols-outlined">arrow_back</span>
                <span className="text-sm hidden md:inline">返回</span>
             </button>
             <div className="size-8 flex items-center justify-center text-primary">
                 <span className="material-symbols-outlined text-3xl">view_column</span>
             </div>
             <h2 className="text-lg font-bold truncate">大纲规划</h2>
         </div>
         <div className="flex gap-2 md:gap-3">
             <button 
                onClick={() => changeView(ViewState.MEMORY)} 
                className="flex items-center gap-2 bg-surface-highlight/50 hover:bg-surface-highlight text-text-secondary hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors border border-white/5"
                title="查看全局伏笔与记忆库"
            >
                <span className="material-symbols-outlined text-sm">hub</span> <span className="hidden sm:inline">记忆库</span>
            </button>
            <div className="w-[1px] h-6 bg-surface-highlight/50 mx-1"></div>
            {selectedForBatch.size > 0 && (
                <button 
                    onClick={startBatchGen}
                    className="flex items-center gap-2 bg-accent hover:bg-cyan-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] animate-pulse"
                >
                    <span className="material-symbols-outlined text-sm">bolt</span> <span className="hidden sm:inline">批量生成 ({selectedForBatch.size})</span>
                </button>
            )}
            <button 
                onClick={() => changeView(ViewState.RUNNING, RunningScenario.OUTLINE_GEN)} 
                className="flex items-center gap-2 bg-surface-highlight hover:bg-surface-highlight/80 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors border border-white/5"
            >
                <span className="material-symbols-outlined text-sm">psychology</span> <span className="hidden sm:inline">AI 补全</span>
            </button>
         </div>
      </header>

      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
           {/* Sidebar - Navigation Tree */}
           <aside className="w-full md:w-[320px] bg-background-dark border-b md:border-b-0 md:border-r border-surface-highlight flex flex-col shrink-0 max-h-[200px] md:max-h-none overflow-y-auto">
               <div className="p-4 border-b border-surface-highlight/50 flex justify-between items-center bg-surface-highlight/5 sticky top-0 bg-background-dark z-10">
                   <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">内容目录</h3>
                   <div className="flex gap-2">
                       <button onClick={() => setSelectedForBatch(new Set())} className="text-[10px] text-text-secondary hover:text-white">清空</button>
                   </div>
               </div>
               <div className="flex-1 p-2 space-y-2 custom-scrollbar">
                    {volumes.map(vol => (
                        <div key={vol.id} className="mb-2">
                            <div 
                                className="flex items-center gap-2 px-3 py-2 rounded-lg text-white hover:bg-surface-highlight/20 cursor-pointer select-none group"
                                onClick={() => toggleVolume(vol.id)}
                            >
                                <span className={`material-symbols-outlined text-text-secondary text-lg transition-transform ${collapsedVolumes.has(vol.id) ? '-rotate-90' : 'rotate-0'}`}>expand_more</span>
                                <span className="font-bold text-sm truncate flex-1">{vol.title}</span>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); addNewChapter(vol.id); }}
                                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-primary/20 rounded text-text-secondary hover:text-primary transition-all"
                                >
                                    <span className="material-symbols-outlined text-base">add</span>
                                </button>
                            </div>
                            
                            {!collapsedVolumes.has(vol.id) && (
                                <div className="ml-4 pl-4 border-l border-surface-highlight space-y-1 mt-1">
                                    {vol.chapters.map(chapter => (
                                        <div 
                                            key={chapter.id}
                                            onClick={() => setActiveChapterId(chapter.id)}
                                            className={`group flex items-center gap-2 px-3 py-2 rounded-lg text-sm cursor-pointer transition-all border border-transparent ${
                                                activeChapterId === chapter.id 
                                                ? 'bg-primary/10 text-primary border-primary/20 font-medium' 
                                                : 'text-text-secondary hover:text-white hover:bg-surface-highlight/20'
                                            }`}
                                        >
                                            <div 
                                                onClick={(e) => { e.stopPropagation(); toggleSelectForBatch(chapter.id); }}
                                                className={`size-4 rounded border flex items-center justify-center transition-colors shrink-0 ${
                                                    selectedForBatch.has(chapter.id) 
                                                    ? 'bg-accent border-accent text-white' 
                                                    : 'border-surface-highlight group-hover:border-text-secondary'
                                                }`}
                                            >
                                                {selectedForBatch.has(chapter.id) && <span className="material-symbols-outlined text-[10px] font-bold">check</span>}
                                            </div>
                                            <span className="truncate flex-1">{chapter.title}</span>
                                            <span className={`material-symbols-outlined text-sm ${getStatusColor(chapter.status)}`}>
                                                {getStatusIcon(chapter.status)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
               </div>
           </aside>

           {/* Main Editor */}
           <main className="flex-1 bg-[#0c0a15] overflow-y-auto custom-scrollbar relative min-w-0">
                {activeData ? (
                    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 py-10 pb-32 animate-fade-in">
                        {/* Breadcrumbs */}
                        <div className="flex items-center gap-2 text-text-secondary text-xs mb-6 overflow-hidden text-ellipsis whitespace-nowrap">
                             <span>结构规划</span> 
                             <span className="material-symbols-outlined text-[10px]">chevron_right</span> 
                             <span className="truncate">{activeData.vol.title}</span>
                             <span className="material-symbols-outlined text-[10px]">chevron_right</span> 
                             <span className="text-primary truncate">{activeData.chapter.title}</span>
                        </div>

                        {/* Title & Metadata Editor */}
                        <div className="mb-8 border-b border-surface-highlight pb-8">
                             <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
                                 <input 
                                    value={activeData.chapter.title}
                                    onChange={(e) => updateChapterTitle(e.target.value)}
                                    className="bg-transparent text-2xl md:text-3xl font-black text-white w-full focus:outline-none focus:ring-0 placeholder-text-secondary/30"
                                    placeholder="输入章节标题..."
                                 />
                                 <div className={`shrink-0 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 ${
                                     activeData.chapter.status === 'review_pending' 
                                        ? 'bg-warning/10 text-warning border border-warning/20' 
                                        : activeData.chapter.status === 'completed'
                                            ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                                            : 'bg-surface-highlight text-text-secondary'
                                 }`}>
                                     {activeData.chapter.status === 'review_pending' && <span className="material-symbols-outlined text-xs">smart_toy</span>}
                                     {activeData.chapter.status === 'review_pending' ? 'AI 待审' : 
                                      activeData.chapter.status === 'completed' ? '已定稿' : '草稿中'}
                                 </div>
                             </div>
                             
                             <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4 lg:gap-6">
                                 <div className="flex gap-4 w-full lg:w-auto">
                                     <div className="flex items-center gap-2 bg-surface-dark border border-surface-highlight rounded-xl px-4 py-2 flex-1 lg:flex-none">
                                         <span className="material-symbols-outlined text-text-secondary text-base">sticky_note_2</span>
                                         <input 
                                            type="number"
                                            value={activeData.chapter.wordCount}
                                            onChange={(e) => updateWordCount(e.target.value)}
                                            className="bg-transparent text-sm font-mono text-white w-full lg:w-20 focus:outline-none text-right"
                                         />
                                         <span className="text-xs text-text-secondary shrink-0">字</span>
                                     </div>
                                 </div>

                                 <div className="ml-auto flex flex-wrap gap-2 w-full lg:w-auto justify-end">
                                    {activeData.chapter.status === 'review_pending' ? (
                                        <button 
                                            onClick={() => changeView(ViewState.REVIEW, undefined, { chapterId: activeData.chapter.id })}
                                            className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-warning hover:bg-warning/90 text-black text-sm font-bold px-6 py-2 rounded-xl transition-all shadow-glow hover:scale-105"
                                        >
                                            <span className="material-symbols-outlined text-lg">rate_review</span> 
                                            <span className="whitespace-nowrap">开始审核</span>
                                        </button>
                                    ) : (
                                        <>
                                            <button 
                                                onClick={() => toggleSelectForBatch(activeData.chapter.id)}
                                                className={`flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all border ${
                                                    selectedForBatch.has(activeData.chapter.id)
                                                    ? 'bg-accent/20 border-accent text-accent'
                                                    : 'bg-surface-highlight/30 border-surface-highlight text-text-secondary hover:text-white'
                                                }`}
                                            >
                                                <span className="material-symbols-outlined text-lg">queue</span>
                                                <span className="whitespace-nowrap">{selectedForBatch.has(activeData.chapter.id) ? '已加入队列' : '批量'}</span>
                                            </button>
                                            <button 
                                                onClick={() => changeView(ViewState.RUNNING, RunningScenario.CHAPTER_GEN)} 
                                                className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-primary hover:bg-indigo-500 text-white text-sm font-bold px-6 py-2 rounded-xl transition-all shadow-glow"
                                            >
                                                <span className="material-symbols-outlined text-lg">auto_fix</span> 
                                                <span className="whitespace-nowrap">单章生成</span>
                                            </button>
                                        </>
                                    )}
                                 </div>
                             </div>
                        </div>

                        {/* Events and Curve Editors (Existing code) */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2 mb-2">
                                    <span className="material-symbols-outlined text-primary text-base">format_list_bulleted</span> 章节事件节点
                                </h3>
                                <div className="space-y-3">
                                    {activeData.chapter.events.map((event, idx) => (
                                        <div key={idx} className="group flex items-start gap-4 bg-surface-dark border border-surface-highlight rounded-2xl p-4 hover:border-primary/30 transition-colors">
                                            <div className="mt-1 size-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold shrink-0">{idx + 1}</div>
                                            <textarea 
                                                value={event}
                                                onChange={(e) => updateEvent(idx, e.target.value)}
                                                className="w-full bg-transparent text-gray-300 text-sm leading-relaxed focus:outline-none resize-none min-h-[50px] custom-scrollbar"
                                                placeholder="输入该节点的情节描述..."
                                            />
                                            <button onClick={() => removeEvent(idx)} className="opacity-0 group-hover:opacity-100 p-1 text-text-secondary hover:text-red-400">
                                                <span className="material-symbols-outlined text-sm">delete</span>
                                            </button>
                                        </div>
                                    ))}
                                    <button 
                                        onClick={addEvent}
                                        className="w-full py-4 border-2 border-dashed border-surface-highlight rounded-2xl text-text-secondary hover:text-white hover:border-primary/50 transition-all flex items-center justify-center gap-2 text-xs"
                                    >
                                        <span className="material-symbols-outlined text-sm">add_circle</span> 添加新事件
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <h3 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2 mb-2">
                                    <span className="material-symbols-outlined text-accent text-base">insights</span> 叙事节奏控制
                                </h3>
                                <div className="bg-surface-dark border border-surface-highlight rounded-2xl p-6 h-60 shadow-inner">
                                     <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={activeData.chapter.curve}>
                                            <defs>
                                                <linearGradient id="colorCurve" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#2a283e" vertical={false} />
                                            <XAxis dataKey="name" tick={{fontSize: 10, fill: '#9492a8'}} axisLine={false} tickLine={false} />
                                            <YAxis hide domain={[0, 100]} />
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: '#1a1926', border: 'none', borderRadius: '12px', fontSize: '12px' }}
                                                itemStyle={{ color: '#06b6d4' }}
                                            />
                                            <Area type="monotone" dataKey="value" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorCurve)" />
                                        </AreaChart>
                                     </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-text-secondary animate-pulse p-10 text-center">
                        <div className="size-20 rounded-full border-2 border-dashed border-surface-highlight flex items-center justify-center mb-4">
                             <span className="material-symbols-outlined text-4xl">auto_stories</span>
                        </div>
                        <p className="font-bold tracking-widest text-xs uppercase">请从侧边栏选择章节进行编辑</p>
                    </div>
                )}
           </main>
      </div>
    </div>
  );
};

export default Outline;
