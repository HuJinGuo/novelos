import React from 'react';
import { ViewState, RunningScenario, Chapter } from '../types';

interface WritingProps {
  changeView: (view: ViewState, scenario?: RunningScenario, extra?: any) => void;
  onBack: () => void;
  chapter?: Chapter | null;
}

const Writing: React.FC<WritingProps> = ({ changeView, onBack, chapter }) => {
  if (!chapter) return null;

  return (
    <div className="flex flex-col h-screen w-full bg-background-dark text-white font-display overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-surface-highlight bg-background-dark shrink-0 z-20">
            <div className="flex items-center gap-4 min-w-0">
                <button onClick={onBack} className="text-text-secondary hover:text-white flex items-center gap-1 shrink-0">
                    <span className="material-symbols-outlined">arrow_back</span>
                    <span className="text-sm hidden md:inline">返回大纲</span>
                </button>
                <div className="size-8 flex items-center justify-center text-primary bg-primary/10 rounded-lg shrink-0">
                    <span className="material-symbols-outlined text-2xl">edit_note</span>
                </div>
                <h2 className="text-lg font-bold shrink-0 hidden sm:block">写作中</h2>
                <div className="h-4 w-[1px] bg-surface-highlight mx-1 hidden sm:block"></div>
                <span className="text-text-secondary text-sm truncate">{chapter.title}</span>
            </div>
            <div className="flex gap-2 md:gap-4 items-center shrink-0">
                 <button onClick={() => changeView(ViewState.MEMORY)} className="text-text-secondary hover:text-primary transition-colors flex items-center gap-2 text-sm border border-surface-highlight rounded-lg px-2 md:px-3 py-1.5 bg-surface-highlight/10">
                    <span className="material-symbols-outlined text-sm">hub</span> <span className="hidden md:inline">记忆库</span>
                 </button>
                 
                 <div className="h-6 w-[1px] bg-surface-highlight"></div>

                 <button 
                    onClick={() => changeView(ViewState.FINISH)} 
                    className="text-text-secondary hover:text-white text-sm font-medium px-2 md:px-3 py-1.5 transition-colors whitespace-nowrap"
                 >
                    完结全书
                 </button>

                 <button 
                    onClick={() => changeView(ViewState.RUNNING, RunningScenario.CHAPTER_GEN)} 
                    className="bg-primary hover:bg-primary-glow text-white px-3 md:px-4 py-2 rounded-lg font-bold text-sm transition-colors shadow-glow hover:shadow-lg flex items-center gap-2"
                 >
                    <span className="material-symbols-outlined text-lg">skip_next</span>
                    <span className="hidden md:inline">生成下一章</span>
                 </button>
            </div>
        </header>

        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
             {/* Main Editor */}
            <main className="flex-1 bg-[#0c0a15] flex flex-col relative overflow-hidden order-1 lg:order-1">
                <div className="flex-1 overflow-y-auto w-full flex justify-center custom-scrollbar">
                    <div className="w-full max-w-4xl px-6 md:px-16 py-10 md:py-20 pb-40">
                         <div className="mb-12 text-center">
                             <div className="inline-block px-3 py-1 rounded-full bg-surface-highlight/30 text-text-secondary text-xs tracking-widest mb-4 border border-surface-highlight/50">
                                 {chapter.status === 'drafting' ? '草稿' : '定稿'}
                             </div>
                             <h1 className="font-serif text-3xl md:text-4xl text-white font-bold tracking-wide mb-2">{chapter.title}</h1>
                         </div>
                         <div className="prose prose-invert prose-lg max-w-none font-serif text-gray-300 leading-loose outline-none whitespace-pre-wrap" contentEditable suppressContentEditableWarning>
                             {chapter.content || "开始写作..."}
                         </div>
                    </div>
                </div>
            </main>

            {/* Sidebar Agents */}
            <aside className="w-full lg:w-[320px] bg-background-dark border-t lg:border-t-0 lg:border-l border-surface-highlight flex flex-col shrink-0 order-2 lg:order-2 max-h-[200px] lg:max-h-none overflow-y-auto">
                <div className="p-4 border-b border-surface-highlight flex justify-between items-center bg-surface-dark/50 sticky top-0 backdrop-blur-sm z-10">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-xl">hub</span>
                        <h3 className="text-white text-sm font-bold tracking-wide">代理工作流</h3>
                    </div>
                </div>
                <div className="flex-1 p-4 space-y-4 custom-scrollbar">
                    <div className="rounded-xl bg-surface-dark border border-primary/40 p-4 shadow-glow relative overflow-hidden">
                        <div className="flex justify-between items-start mb-3 relative z-10">
                            <div className="flex items-center gap-2">
                                <div className="size-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center">
                                    <span className="material-symbols-outlined text-lg animate-pulse">edit</span>
                                </div>
                                <div>
                                    <h4 className="text-white text-sm font-bold">作家代理</h4>
                                    <span className="text-[10px] text-primary font-bold uppercase tracking-wider flex items-center gap-1">活跃</span>
                                </div>
                            </div>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed relative z-10">正在实时监控上下文一致性...</p>
                    </div>
                    {/* Chat Log */}
                    <div className="mt-6 pt-4 border-t border-surface-highlight">
                         <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-3">协作日志</h4>
                         <div className="space-y-3">
                             <div className="flex gap-2">
                                 <div className="size-6 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0"><span className="material-symbols-outlined text-xs">smart_toy</span></div>
                                 <div className="bg-surface-highlight/20 rounded-lg rounded-tl-none p-2 text-xs text-gray-300"><span className="text-emerald-500 font-bold block text-[10px] mb-0.5">规划代理</span>建议在进入时增加环境细节，暗示此处的衰败。</div>
                             </div>
                         </div>
                    </div>
                </div>
            </aside>
        </div>
    </div>
  );
};

export default Writing;
