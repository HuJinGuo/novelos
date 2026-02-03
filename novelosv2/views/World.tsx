import React, { useState } from 'react';
import { ViewState, RunningScenario } from '../types';

interface WorldProps {
  changeView: (view: ViewState, scenario?: RunningScenario) => void;
  onBack: () => void;
}

// --- Types ---
interface Character {
  id: string;
  name: string;
  role: string;
  avatarSeed: string;
  desc: string;
  background: string;
  features: string;
}

interface Location {
  id: string;
  name: string;
  desc: string;
}

interface CoreSettings {
  title: string;
  theme: string;
  description: string;
  rules: string;
}

interface WorldData {
  core: CoreSettings;
  geography: Location[];
  characters: Character[];
}

// --- Initial Data ---
const INITIAL_DATA: WorldData = {
  core: {
    title: "深渊回响",
    theme: "反乌托邦 / 赛博朋克 / 克苏鲁",
    description: "2150年，核战后的世界被巨型企业垄断。人类聚集在巨大的地下城中生存，地表被辐射和变异生物占据。名为“深渊”的神秘数据网络觉醒，开始侵蚀现实世界。",
    rules: "1. 义体改造超过50%会导致精神异变（赛博精神病）。\n2. 纯种人类拥有名为“灵视”的潜能。\n3. 所有的科技都基于挖掘出的史前文明遗物。"
  },
  geography: [
    { id: 'loc1', name: "地下城第13区", desc: "贫民窟，充斥着黑市、非法诊所和帮派。终年不见阳光，空气潮湿，充满机油味。" },
    { id: 'loc2', name: "上城区·云端", desc: "悬浮在空中的富人区，拥有人造阳光和纯净空气。被高强度的能量护盾包裹，与下层完全隔绝。" },
    { id: 'loc3', name: "旧世界废墟", desc: "地表辐射区，埋藏着旧时代的秘密。出没着被称为'拾荒者'的变异生物。" }
  ],
  characters: [
    {
      id: '1',
      name: "沈默",
      role: "主角",
      avatarSeed: "shenmo",
      desc: "旧时代的孤儿，在新世界的废墟中寻找真相。拥有感知“数据流”的特殊体质。",
      background: "出生于地下城第13区，是前反抗军领袖的独子。在“大清洗”中幸存下来，被一位名叫“老乔”的机械师收养。表面身份是拾荒者，但在暗网中以“沉默者”的代号活动。",
      features: "冷静, 精通技术, 义眼-Mk.III, 沉默寡言"
    },
    {
      id: '2',
      name: "林语",
      role: "配角",
      avatarSeed: "linyu",
      desc: "第13区黑市医生，擅长非法义体改造，性格泼辣但心地善良。",
      background: "曾是上城区的精英研究员，因触犯禁忌进行人体实验而被流放。在第13区开设了一家黑诊所。",
      features: "毒舌, 医术高超, 隐藏机械臂, 厌恶公司"
    },
    {
      id: '3',
      name: "苏青青",
      role: "反派",
      avatarSeed: "su",
      desc: "公司执行部队队长，冷酷无情的杀戮机器，对公司绝对忠诚。",
      background: "从小在公司的孤儿院通过优胜劣汰选拔出来的超级士兵。接受了全身90%的义体改造。",
      features: "格斗专家, 重型义体, 无痛觉, 战术指挥"
    }
  ]
};

type SelectionType = 'CORE' | 'GEO' | 'CHAR';

const World: React.FC<WorldProps> = ({ changeView, onBack }) => {
  const [data, setData] = useState<WorldData>(INITIAL_DATA);
  const [selection, setSelection] = useState<{type: SelectionType, id?: string}>({type: 'CHAR', id: '1'});

  // --- Handlers ---
  const updateCore = (field: keyof CoreSettings, value: string) => {
    setData(prev => ({ ...prev, core: { ...prev.core, [field]: value } }));
  };

  const updateCharacter = (id: string, field: keyof Character, value: string) => {
    setData(prev => ({
      ...prev,
      characters: prev.characters.map(c => c.id === id ? { ...c, [field]: value } : c)
    }));
  };

  const updateGeography = (id: string, field: keyof Location, value: string) => {
    setData(prev => ({
      ...prev,
      geography: prev.geography.map(g => g.id === id ? { ...g, [field]: value } : g)
    }));
  };

  const addLocation = () => {
    const newLoc: Location = { id: Date.now().toString(), name: "新地点", desc: "描述..." };
    setData(prev => ({ ...prev, geography: [...prev.geography, newLoc] }));
  };

  const deleteLocation = (id: string) => {
    setData(prev => ({ ...prev, geography: prev.geography.filter(g => g.id !== id) }));
  };

  // --- Render Helpers ---

  const renderSidebar = () => (
    <aside className="w-full lg:w-[280px] bg-background-dark border-r border-surface-highlight flex flex-col shrink-0 lg:h-full max-h-[200px] lg:max-h-none overflow-y-auto">
      <div className="p-4 border-b border-surface-highlight/50 flex justify-between items-center sticky top-0 bg-background-dark z-10">
        <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary">世界架构</h3>
        <button className="text-text-secondary hover:text-white"><span className="material-symbols-outlined text-lg">add_circle</span></button>
      </div>
      <div className="flex-1 p-3 space-y-2 custom-scrollbar">
        {/* Core Settings Item */}
        <div 
          onClick={() => setSelection({type: 'CORE'})}
          className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 transition-colors ${selection.type === 'CORE' ? 'bg-primary/20 text-white' : 'hover:bg-surface-highlight/50 text-text-secondary hover:text-white'}`}
        >
          <div className="flex items-center gap-3">
            <span className={`material-symbols-outlined ${selection.type === 'CORE' ? 'text-primary' : ''}`}>hexagon</span>
            <span className="text-sm font-medium">核心设定</span>
          </div>
        </div>

        {/* Characters Group */}
        <details className="group" open>
          <summary className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 hover:bg-surface-highlight/50 transition-colors text-white select-none">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-text-secondary">groups</span>
              <span className="text-sm font-medium">角色档案</span>
            </div>
            <span className="material-symbols-outlined text-text-secondary text-lg group-open:rotate-180 transition-transform">expand_more</span>
          </summary>
          <div className="pl-4 mt-1 space-y-1 border-l border-surface-highlight ml-4">
            {data.characters.map(char => (
              <div 
                key={char.id}
                onClick={() => setSelection({type: 'CHAR', id: char.id})}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer text-sm transition-colors ${
                  selection.type === 'CHAR' && selection.id === char.id
                    ? 'bg-primary/20 text-white border-l-2 border-primary'
                    : 'text-text-secondary hover:text-white hover:bg-surface-highlight/30'
                }`}
              >
                <span>{char.name}</span>
                <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded font-bold ${char.role === '主角' ? 'bg-primary text-white' : 'bg-surface-highlight text-text-secondary'}`}>
                  {char.role}
                </span>
              </div>
            ))}
          </div>
        </details>

        {/* Geography Item */}
        <div 
          onClick={() => setSelection({type: 'GEO'})}
          className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 transition-colors ${selection.type === 'GEO' ? 'bg-primary/20 text-white' : 'hover:bg-surface-highlight/50 text-text-secondary hover:text-white'}`}
        >
          <div className="flex items-center gap-3">
            <span className={`material-symbols-outlined ${selection.type === 'GEO' ? 'text-primary' : ''}`}>map</span>
            <span className="text-sm font-medium">地理环境</span>
          </div>
        </div>
      </div>
    </aside>
  );

  const renderContent = () => {
    if (selection.type === 'CORE') {
      return (
        <div className="w-full max-w-4xl px-6 md:px-8 py-10 pb-32 animate-fade-in">
          <div className="flex items-center gap-2 text-text-secondary text-xs mb-6">
              <span>世界观</span> <span className="material-symbols-outlined text-[10px]">chevron_right</span> <span className="text-white">核心设定</span>
          </div>
          <div className="mb-8 border-b border-surface-highlight pb-6">
             <input 
                value={data.core.title}
                onChange={(e) => updateCore('title', e.target.value)}
                className="bg-transparent text-3xl md:text-4xl font-black text-white w-full focus:outline-none focus:ring-0 placeholder-text-secondary/30 mb-2"
                placeholder="世界名称"
             />
             <div className="flex items-center gap-2 text-text-secondary">
                 <span className="material-symbols-outlined text-sm">style</span>
                 <input 
                    value={data.core.theme}
                    onChange={(e) => updateCore('theme', e.target.value)}
                    className="bg-transparent text-sm w-full focus:outline-none text-primary font-bold"
                    placeholder="题材风格"
                 />
             </div>
          </div>
          
          <div className="space-y-6">
             <div className="group/section bg-surface-dark border border-surface-highlight rounded-xl overflow-hidden hover:border-primary/50 transition-all focus-within:border-primary/50">
                 <div className="px-6 py-4 border-b border-surface-highlight bg-surface-highlight/20 flex justify-between items-center">
                     <div className="flex items-center gap-2">
                         <span className="material-symbols-outlined text-primary">public</span>
                         <h3 className="text-white font-bold text-lg">世界简介</h3>
                     </div>
                 </div>
                 <div className="p-6">
                     <textarea 
                        value={data.core.description}
                        onChange={(e) => updateCore('description', e.target.value)}
                        className="w-full bg-transparent text-gray-300 text-base leading-relaxed focus:outline-none min-h-[120px] resize-none custom-scrollbar"
                        placeholder="描述这个世界的背景、历史和现状..."
                     />
                 </div>
             </div>
             
             <div className="group/section bg-surface-dark border border-surface-highlight rounded-xl overflow-hidden hover:border-primary/50 transition-all focus-within:border-primary/50">
                 <div className="px-6 py-4 border-b border-surface-highlight bg-surface-highlight/20 flex justify-between items-center">
                     <div className="flex items-center gap-2">
                         <span className="material-symbols-outlined text-primary">gavel</span>
                         <h3 className="text-white font-bold text-lg">底层法则</h3>
                     </div>
                 </div>
                 <div className="p-6">
                     <textarea 
                        value={data.core.rules}
                        onChange={(e) => updateCore('rules', e.target.value)}
                        className="w-full bg-transparent text-gray-300 text-base leading-relaxed focus:outline-none min-h-[150px] resize-none custom-scrollbar font-mono text-sm"
                        placeholder="定义这个世界的物理法则、魔法体系或科技限制..."
                     />
                 </div>
             </div>
          </div>
        </div>
      );
    }

    if (selection.type === 'GEO') {
      return (
        <div className="w-full max-w-4xl px-6 md:px-8 py-10 pb-32 animate-fade-in">
          <div className="flex items-center gap-2 text-text-secondary text-xs mb-6">
              <span>世界观</span> <span className="material-symbols-outlined text-[10px]">chevron_right</span> <span className="text-white">地理环境</span>
          </div>
          <div className="flex justify-between items-end mb-8 border-b border-surface-highlight pb-6">
             <h1 className="text-3xl md:text-4xl font-black text-white">地理图鉴</h1>
             <button onClick={addLocation} className="flex items-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 rounded-lg px-4 py-2 text-sm font-bold transition-colors">
                <span className="material-symbols-outlined text-lg">add_location</span> 新增地点
             </button>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
             {data.geography.map((loc) => (
                 <div key={loc.id} className="bg-surface-dark border border-surface-highlight rounded-xl p-6 hover:border-primary/50 transition-all group relative">
                     <input 
                        value={loc.name}
                        onChange={(e) => updateGeography(loc.id, 'name', e.target.value)}
                        className="bg-transparent text-xl font-bold text-white w-full focus:outline-none mb-2"
                        placeholder="地点名称"
                     />
                     <textarea 
                        value={loc.desc}
                        onChange={(e) => updateGeography(loc.id, 'desc', e.target.value)}
                        className="w-full bg-transparent text-text-secondary text-sm leading-relaxed focus:outline-none min-h-[60px] resize-none"
                        placeholder="描述该地点的地貌、气候和人文特征..."
                     />
                     <button 
                        onClick={() => deleteLocation(loc.id)}
                        className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-text-secondary hover:text-red-500 transition-all p-2"
                     >
                         <span className="material-symbols-outlined text-lg">delete</span>
                     </button>
                 </div>
             ))}
          </div>
        </div>
      );
    }

    if (selection.type === 'CHAR' && selection.id) {
        const char = data.characters.find(c => c.id === selection.id);
        if (!char) return <div>Character not found</div>;

        return (
            <div className="w-full max-w-4xl px-6 md:px-8 py-10 pb-32 animate-fade-in">
                 <div className="flex items-center gap-2 text-text-secondary text-xs mb-6">
                     <span>世界观</span> <span className="material-symbols-outlined text-[10px]">chevron_right</span>
                     <span>角色</span> <span className="material-symbols-outlined text-[10px]">chevron_right</span>
                     <span className="text-white">{char.name}</span>
                 </div>

                 {/* Header */}
                 <div className="flex flex-col md:flex-row justify-between items-start mb-10 border-b border-surface-highlight pb-6 gap-6">
                     <div className="flex flex-col sm:flex-row gap-6 w-full">
                         <div className="bg-center bg-no-repeat bg-cover rounded-xl w-24 h-32 shadow-lg border border-surface-highlight shrink-0 mx-auto sm:mx-0" style={{backgroundImage: `url(https://picsum.photos/seed/${char.avatarSeed}/200)`}}></div>
                         <div className="flex flex-col pt-1 w-full">
                             <div className="flex flex-wrap items-center gap-3 mb-2">
                                 <input 
                                    value={char.name}
                                    onChange={(e) => updateCharacter(char.id, 'name', e.target.value)}
                                    className="bg-transparent text-3xl md:text-4xl font-black text-white w-auto focus:outline-none border-b border-transparent hover:border-surface-highlight focus:border-primary transition-colors max-w-full md:max-w-[300px]" 
                                 />
                                 <input 
                                    value={char.role}
                                    onChange={(e) => updateCharacter(char.id, 'role', e.target.value)}
                                    className="px-2 py-0.5 rounded text-xs font-bold bg-primary/20 text-primary border border-primary/30 w-24 text-center focus:outline-none" 
                                 />
                             </div>
                             <textarea 
                                value={char.desc}
                                onChange={(e) => updateCharacter(char.id, 'desc', e.target.value)}
                                className="bg-transparent text-text-secondary text-sm leading-relaxed w-full focus:outline-none resize-none h-16"
                                placeholder="一句话描述角色..."
                             />
                         </div>
                     </div>
                     <div className="flex gap-2 shrink-0 w-full md:w-auto">
                         <button 
                             onClick={() => changeView(ViewState.RUNNING, RunningScenario.WORLD_GEN)} 
                             className="flex-1 md:flex-none flex items-center justify-center bg-surface-highlight hover:bg-surface-highlight/80 text-white rounded-lg px-4 py-2 transition-colors text-sm border border-white/5"
                         >
                             <span className="material-symbols-outlined text-lg mr-2">refresh</span>
                             重置
                         </button>
                         <button 
                            onClick={() => changeView(ViewState.RUNNING, RunningScenario.OUTLINE_GEN)} 
                            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white text-sm font-bold px-6 py-2 rounded-lg transition-colors shadow-glow hover:shadow-lg"
                         >
                            <span className="material-symbols-outlined text-lg">check_circle</span> 
                            生成大纲
                         </button>
                     </div>
                 </div>

                 {/* Sections */}
                 <div className="space-y-6">
                     <div className="group/section bg-surface-dark border border-surface-highlight rounded-xl overflow-hidden hover:border-primary/50 transition-all focus-within:border-primary/50">
                         <div className="px-6 py-4 border-b border-surface-highlight bg-surface-highlight/20 flex justify-between items-center">
                             <div className="flex items-center gap-2">
                                 <span className="material-symbols-outlined text-primary">fingerprint</span>
                                 <h3 className="text-white font-bold text-lg">背景故事</h3>
                             </div>
                         </div>
                         <div className="p-6">
                             <textarea 
                                value={char.background}
                                onChange={(e) => updateCharacter(char.id, 'background', e.target.value)}
                                className="w-full bg-transparent text-gray-300 text-base leading-relaxed focus:outline-none min-h-[100px] resize-none custom-scrollbar"
                                placeholder="输入角色的详细背景故事..."
                             />
                         </div>
                     </div>
                      <div className="group/section bg-surface-dark border border-surface-highlight rounded-xl overflow-hidden hover:border-primary/50 transition-all focus-within:border-primary/50">
                         <div className="px-6 py-4 border-b border-surface-highlight bg-surface-highlight/20 flex justify-between items-center">
                             <div className="flex items-center gap-2">
                                 <span className="material-symbols-outlined text-primary">psychology</span>
                                 <h3 className="text-white font-bold text-lg">特征与标签</h3>
                             </div>
                         </div>
                         <div className="p-6">
                              <p className="text-text-secondary text-xs mb-2">使用逗号分隔多个特征</p>
                              <div className="flex flex-wrap gap-2 mb-3">
                                  {char.features.split(/[,，]/).map((f, i) => f.trim() && (
                                      <span key={i} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-surface-highlight border border-white/10 text-white">
                                          {f.trim()}
                                      </span>
                                  ))}
                              </div>
                              <textarea 
                                value={char.features}
                                onChange={(e) => updateCharacter(char.id, 'features', e.target.value)}
                                className="w-full bg-surface-highlight/10 rounded p-3 text-gray-300 text-sm leading-relaxed focus:outline-none border border-transparent focus:border-surface-highlight min-h-[60px]"
                                placeholder="例如：冷静, 精通技术, 喜欢吃辣..."
                             />
                         </div>
                     </div>
                 </div>
            </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-background-dark text-white font-display overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-surface-highlight bg-background-dark shrink-0 z-20">
         <div className="flex items-center gap-4">
             <button onClick={onBack} className="text-text-secondary hover:text-white flex items-center gap-1">
                <span className="material-symbols-outlined">arrow_back</span>
                <span className="text-sm">返回</span>
             </button>
             <div className="size-8 flex items-center justify-center text-primary">
                 <span className="material-symbols-outlined text-3xl">public</span>
             </div>
             <h2 className="text-lg font-bold">世界观设定</h2>
         </div>
         <div className="flex gap-2">
            <button className="flex items-center justify-center rounded-lg size-10 bg-surface-highlight hover:bg-surface-highlight/80 text-white transition-colors">
                <span className="material-symbols-outlined text-[20px]">notifications</span>
            </button>
            <div className="bg-center bg-no-repeat bg-cover rounded-full size-10 border-2 border-surface-highlight" style={{backgroundImage: "url(https://picsum.photos/seed/avatar/100)"}}></div>
         </div>
      </header>

      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        {renderSidebar()}
        <main className="flex-1 bg-[#0c0a15] overflow-y-auto relative flex flex-col items-center custom-scrollbar min-w-0">
             {renderContent()}
        </main>

        {/* AI Assistant Sidebar (Right) - Hide on mobile if space needs, or stack */}
        <aside className="w-full lg:w-[340px] bg-background-dark border-t lg:border-t-0 lg:border-l border-surface-highlight flex flex-col shrink-0 lg:h-full max-h-[150px] lg:max-h-none overflow-y-auto">
             <div className="p-4 border-b border-surface-highlight flex justify-between items-center bg-surface-highlight/10 sticky top-0 bg-background-dark z-10">
                 <div className="flex items-center gap-2">
                     <span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span></span>
                     <h3 className="text-white text-sm font-bold">AI 助手</h3>
                 </div>
             </div>
             <div className="flex-1 p-4 space-y-4 custom-scrollbar">
                 <div className="flex flex-col gap-2">
                     <div className="flex items-center gap-2 text-text-secondary text-xs font-bold uppercase tracking-wider mb-1">
                         <span className="material-symbols-outlined text-sm text-green-500">check_circle</span> 已完成
                     </div>
                     <div className="bg-surface-highlight/10 rounded-lg p-4 border border-surface-highlight">
                         <p className="text-text-secondary text-xs mb-2">一致性检查</p>
                         <p className="text-white text-sm mb-3">所有设定暂无明显逻辑冲突。建议补充“地理环境”中关于水源的设定。</p>
                         <div className="flex gap-2">
                             <button className="flex-1 bg-surface-highlight hover:bg-surface-highlight/80 text-white text-xs py-2 rounded transition-colors">重新扫描</button>
                             <button className="flex-1 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 text-xs py-2 rounded transition-colors">自动补全</button>
                         </div>
                     </div>
                 </div>
             </div>
        </aside>
      </div>
    </div>
  );
};

export default World;
