import React from 'react';
import MemoryGraph from '../components/MemoryGraph';
import { ProjectMemory } from '../types';

interface MemoryProps {
  onBack: () => void;
  memory?: ProjectMemory;
}

const Memory: React.FC<MemoryProps> = ({ onBack, memory }) => {
  return (
    <div className="flex flex-col h-screen w-full bg-background-dark text-white font-display overflow-hidden">
         <header className="flex items-center justify-between px-6 py-3 border-b border-surface-highlight bg-[#151421] shrink-0 z-30">
             <div className="flex items-center gap-4">
                 <button onClick={onBack} className="text-text-secondary hover:text-white flex items-center gap-1">
                    <span className="material-symbols-outlined">arrow_back</span>
                    <span className="text-sm">返回</span>
                </button>
                 <div className="size-8 flex items-center justify-center text-primary"><span className="material-symbols-outlined text-3xl">hub</span></div>
                 <h2 className="text-lg font-bold">记忆库 (Memory Bank)</h2>
             </div>
             <div className="flex gap-2">
                <button className="flex items-center justify-center rounded-lg size-10 bg-surface-highlight hover:bg-surface-highlight/80 text-white transition-colors">
                    <span className="material-symbols-outlined text-[20px]">notifications</span>
                </button>
                <div className="bg-center bg-no-repeat bg-cover rounded-full size-10 border-2 border-surface-highlight" style={{backgroundImage: "url(https://picsum.photos/seed/avatar/100)"}}></div>
             </div>
         </header>

         <div className="flex flex-1 overflow-hidden relative">
             <main className="flex-1 relative flex flex-col bg-background-dark bg-[radial-gradient(#2a283e_1px,transparent_1px)] bg-[size:40px_40px]">
                 
                 {/* Left: Buried Points Overlay */}
                 <div className="absolute left-6 top-6 bottom-[180px] w-80 bg-surface-dark/95 backdrop-blur-sm border border-surface-highlight rounded-xl shadow-2xl z-20 flex flex-col overflow-hidden animate-fade-in">
                     <div className="p-4 border-b border-surface-highlight flex justify-between items-center bg-gradient-to-r from-surface-highlight/20 to-transparent">
                         <div>
                             <h3 className="text-white font-bold text-base flex items-center gap-2"><span className="material-symbols-outlined text-warning text-lg">visibility</span> 伏笔与暗坑</h3>
                             <p className="text-xs text-text-secondary mt-0.5">待填坑数量: <span className="text-white font-medium">{memory?.buriedPoints.filter(b => b.status === 'UNRESOLVED').length || 0}</span></p>
                         </div>
                     </div>
                     <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                          {memory?.buriedPoints.map(bp => (
                              <div key={bp.id} className="bg-surface-highlight/10 hover:bg-surface-highlight/30 border border-surface-highlight/50 rounded-lg p-3 cursor-pointer transition-colors group">
                                  <div className="flex justify-between items-start mb-1">
                                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                                          bp.importance === 'HIGH' ? 'bg-red-500/20 text-red-500' : 'bg-surface-highlight text-text-secondary'
                                      }`}>{bp.importance === 'HIGH' ? '重要' : '普通'}</span>
                                      <span className="text-[10px] text-text-secondary">{bp.status === 'RESOLVED' ? '已填坑' : '未解决'}</span>
                                  </div>
                                  <p className="text-sm text-gray-300 line-clamp-3 mb-2 font-medium">{bp.content}</p>
                                  <div className="flex items-center gap-2 text-[10px] text-text-secondary border-t border-white/5 pt-2">
                                      <span className="material-symbols-outlined text-xs">auto_stories</span> 来自章节 ID: {bp.chapterId}
                                  </div>
                              </div>
                          ))}
                          {(!memory?.buriedPoints || memory.buriedPoints.length === 0) && (
                              <div className="text-center text-text-secondary text-xs py-8">暂无记录</div>
                          )}
                     </div>
                 </div>

                 {/* Graph Area (Visualization) */}
                 <div className="flex-1 relative overflow-hidden">
                      <MemoryGraph />
                 </div>
                 
                 {/* Timeline */}
                 <div className="h-44 bg-[#151421] border-t border-surface-highlight z-30 flex flex-col shrink-0">
                     <div className="px-6 py-2 border-b border-surface-highlight/50 flex justify-between items-center">
                         <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary flex items-center gap-2"><span className="material-symbols-outlined text-sm">history</span> 故事发展时间轴</h3>
                     </div>
                     <div className="flex-1 overflow-x-auto overflow-y-hidden flex items-center px-10 relative custom-scrollbar">
                         <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-surface-highlight -translate-y-1/2"></div>
                         <div className="flex gap-12 relative w-full min-w-max pb-4 pt-8">
                              {memory?.timeline.map((event, idx) => (
                                  <div key={event.id} className="relative group cursor-pointer w-48 text-center flex flex-col items-center">
                                      <div className={`absolute top-[-25px] left-1/2 -translate-x-1/2 size-6 rounded-full border-2 z-10 flex items-center justify-center transition-all ${
                                          idx === memory.timeline.length - 1 
                                            ? 'bg-surface-dark border-accent shadow-[0_0_10px_rgba(6,182,212,0.6)]' 
                                            : 'bg-surface-dark border-text-secondary'
                                      }`}>
                                          {idx === memory.timeline.length - 1 && <div className="size-2 bg-accent rounded-full"></div>}
                                      </div>
                                      <div className="text-[10px] text-text-secondary mb-1 font-mono">{event.timestamp}</div>
                                      <h4 className={`text-sm font-bold mb-1 ${idx === memory.timeline.length - 1 ? 'text-accent' : 'text-gray-300'}`}>{event.title}</h4>
                                      <p className="text-[10px] text-text-secondary line-clamp-2 px-2 opacity-0 group-hover:opacity-100 transition-opacity bg-surface-dark p-2 rounded border border-surface-highlight absolute top-12 w-full z-20">
                                          {event.summary}
                                      </p>
                                  </div>
                              ))}
                              {(!memory?.timeline || memory.timeline.length === 0) && (
                                  <div className="text-text-secondary text-sm ml-4">暂无时间线记录...</div>
                              )}
                         </div>
                     </div>
                 </div>
             </main>
         </div>
    </div>
  );
};

export default Memory;
