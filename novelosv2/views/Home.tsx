import React, { useState } from 'react';
import { Play, BookOpen, Clock, Plus, Zap } from 'lucide-react';
import { ViewState, RunningScenario } from '../types';
import { RECENT_PROJECTS } from '../constants';
import ApiSettingsModal from '../components/ApiSettingsModal';

interface HomeProps {
  changeView: (view: ViewState, scenario?: RunningScenario) => void;
}

const Home: React.FC<HomeProps> = ({ changeView }) => {
  const [prompt, setPrompt] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="flex flex-col h-screen w-full bg-background-dark relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[100px]"></div>
      </div>

      <header className="flex items-center justify-between px-4 md:px-8 py-4 md:py-6 z-10 shrink-0">
        <div className="flex items-center gap-3">
            <div className="size-8 md:size-10 flex items-center justify-center text-primary bg-primary/10 rounded-xl">
                <Zap size={20} className="md:w-6 md:h-6" />
            </div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight text-white">NOVEL<span className="text-primary">OS</span></h1>
        </div>
        <div className="flex gap-4">
             {/* Settings Button */}
             <button 
                onClick={() => setIsSettingsOpen(true)}
                className="size-10 rounded-full bg-surface-highlight flex items-center justify-center text-text-secondary hover:text-white hover:bg-primary/20 hover:text-primary transition-all cursor-pointer border border-transparent hover:border-primary/30"
                title="API 管理"
             >
                <span className="material-symbols-outlined">settings_ethernet</span>
             </button>
             <div className="size-10 rounded-full border border-surface-highlight bg-[url('https://picsum.photos/seed/avatar/200')] bg-cover"></div>
        </div>
      </header>

      <ApiSettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

      <main className="flex-1 z-10 flex flex-col items-center justify-center p-4 md:p-8 pb-20 md:pb-32 overflow-y-auto custom-scrollbar">
        
        {/* Hero Input */}
        <div className="w-full max-w-2xl mb-12 md:mb-20 relative group shrink-0">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary via-accent to-primary rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative bg-surface-dark border border-surface-highlight rounded-2xl p-2 flex flex-col shadow-2xl">
                <input 
                    type="text" 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="用一句话描述你想写的小说..."
                    className="w-full bg-transparent border-none text-white text-base md:text-lg p-3 md:p-4 focus:ring-0 focus:outline-none placeholder-text-secondary/50"
                />
                <div className="flex flex-col md:flex-row justify-between items-center px-2 md:px-4 pb-2 gap-3 md:gap-0">
                    <div className="flex gap-2 w-full md:w-auto overflow-x-auto no-scrollbar">
                        <button className="px-3 py-1.5 rounded-lg bg-surface-highlight/50 hover:bg-surface-highlight text-xs text-text-secondary hover:text-white transition-colors border border-white/5 flex items-center gap-1 whitespace-nowrap">
                            <span className="material-symbols-outlined text-sm">category</span> 流派
                        </button>
                        <button className="px-3 py-1.5 rounded-lg bg-surface-highlight/50 hover:bg-surface-highlight text-xs text-text-secondary hover:text-white transition-colors border border-white/5 flex items-center gap-1 whitespace-nowrap">
                             <span className="material-symbols-outlined text-sm">palette</span> 风格
                        </button>
                         <button className="px-3 py-1.5 rounded-lg bg-surface-highlight/50 hover:bg-surface-highlight text-xs text-text-secondary hover:text-white transition-colors border border-white/5 flex items-center gap-1 whitespace-nowrap">
                             <span className="material-symbols-outlined text-sm">format_align_left</span> 篇幅
                        </button>
                    </div>
                    <button 
                        onClick={() => changeView(ViewState.RUNNING, RunningScenario.WORLD_GEN)}
                        className="w-full md:w-auto bg-primary hover:bg-indigo-500 text-white px-6 py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-glow hover:shadow-lg whitespace-nowrap"
                    >
                        <Zap size={18} fill="currentColor" />
                        启动引擎
                    </button>
                </div>
            </div>
        </div>

        {/* Recent List */}
        <div className="w-full max-w-5xl shrink-0">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-white font-bold text-lg flex items-center gap-2">
                    <Clock size={20} className="text-text-secondary" />
                    最近项目
                </h3>
                <button className="text-sm text-text-secondary hover:text-primary transition-colors">查看全部</button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                {RECENT_PROJECTS.map(project => (
                    <div 
                        key={project.id}
                        onClick={() => {
                            if (project.status === 'COMPLETED') {
                                changeView(ViewState.FINISH);
                            } else {
                                changeView(ViewState.WRITING);
                            }
                        }}
                        className="group bg-surface-dark border border-surface-highlight rounded-xl p-4 hover:border-primary/50 transition-all cursor-pointer relative overflow-hidden"
                    >
                        <div className="flex gap-4">
                            <div 
                                className="w-16 h-24 md:w-20 md:h-28 bg-cover bg-center rounded-lg shadow-lg shrink-0 group-hover:scale-105 transition-transform duration-500"
                                style={{ backgroundImage: `url(${project.cover})` }}
                            ></div>
                            <div className="flex flex-col justify-between py-1 flex-1 min-w-0">
                                <div>
                                    <h4 className="text-white font-bold group-hover:text-primary transition-colors line-clamp-2 text-sm md:text-base">{project.title}</h4>
                                    <span className={`text-[10px] px-2 py-0.5 rounded border mt-2 inline-block ${
                                        project.status === 'COMPLETED' 
                                            ? 'bg-green-500/10 text-green-500 border-green-500/20' 
                                            : 'bg-primary/10 text-primary border-primary/20'
                                    }`}>
                                        {project.status === 'COMPLETED' ? '已完成' : '进行中'}
                                    </span>
                                </div>
                                <div>
                                    <div className="flex justify-between text-xs text-text-secondary mb-1">
                                        <span>进度</span>
                                        <span>{project.progress}%</span>
                                    </div>
                                    <div className="w-full bg-surface-highlight h-1.5 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full rounded-full ${project.status === 'COMPLETED' ? 'bg-green-500' : 'bg-primary'}`} 
                                            style={{ width: `${project.progress}%`}}
                                        ></div>
                                    </div>
                                    <div className="text-[10px] text-text-secondary mt-2 flex justify-between">
                                        <span>{project.wordCount.toLocaleString()} 字</span>
                                        <span>{project.lastEdited}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                
                {/* New Project Card */}
                <button 
                     onClick={() => { setPrompt(""); }}
                     className="bg-surface-highlight/20 border border-dashed border-surface-highlight rounded-xl p-4 flex flex-col items-center justify-center gap-3 text-text-secondary hover:text-white hover:border-primary/50 hover:bg-surface-highlight/30 transition-all group min-h-[140px]"
                >
                    <div className="size-12 rounded-full bg-surface-highlight flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Plus size={24} />
                    </div>
                    <span className="font-medium">新建项目</span>
                </button>
            </div>
        </div>

      </main>
    </div>
  );
};

export default Home;
