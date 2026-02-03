import React, { useState } from 'react';
import { AgentRole, AgentConfig, ApiEndpoint, ApiProvider } from '../types';
import { DEFAULT_AGENT_CONFIGS } from '../constants';

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<AgentRole>(AgentRole.PLANNER);
  const [configs, setConfigs] = useState<Record<AgentRole, AgentConfig>>(DEFAULT_AGENT_CONFIGS);
  
  // UI State for editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempEndpoint, setTempEndpoint] = useState<ApiEndpoint | null>(null);

  if (!isOpen) return null;

  // --- Handlers ---

  const handleToggleEnabled = () => {
    setConfigs(prev => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        enabled: !prev[activeTab].enabled
      }
    }));
  };

  const handleSetActive = (id: string) => {
    setConfigs(prev => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        activeEndpointId: id
      }
    }));
  };

  const handleAddNew = () => {
    const newEndpoint: ApiEndpoint = {
      id: Date.now().toString(),
      name: 'New API Config',
      provider: 'NVIDIA',
      baseUrl: 'https://integrate.api.nvidia.com/v1',
      apiKey: '',
      model: ''
    };
    setTempEndpoint(newEndpoint);
    setEditingId(newEndpoint.id);
  };

  const handleEdit = (endpoint: ApiEndpoint) => {
    setTempEndpoint({ ...endpoint });
    setEditingId(endpoint.id);
  };

  const handleDelete = (id: string) => {
    setConfigs(prev => {
        const currentRoleConfig = prev[activeTab];
        const newEndpoints = currentRoleConfig.endpoints.filter(e => e.id !== id);
        
        // If we deleted the active one, select the first available or null
        let newActiveId = currentRoleConfig.activeEndpointId;
        if (id === currentRoleConfig.activeEndpointId) {
            newActiveId = newEndpoints.length > 0 ? newEndpoints[0].id : null;
        }

        return {
            ...prev,
            [activeTab]: {
                ...currentRoleConfig,
                endpoints: newEndpoints,
                activeEndpointId: newActiveId
            }
        };
    });
  };

  const handleSaveEndpoint = () => {
    if (!tempEndpoint) return;
    
    setConfigs(prev => {
        const currentRoleConfig = prev[activeTab];
        const existingIndex = currentRoleConfig.endpoints.findIndex(e => e.id === tempEndpoint.id);
        
        let newEndpoints;
        let newActiveId = currentRoleConfig.activeEndpointId;

        if (existingIndex >= 0) {
            // Update existing
            newEndpoints = [...currentRoleConfig.endpoints];
            newEndpoints[existingIndex] = tempEndpoint;
        } else {
            // Add new
            newEndpoints = [...currentRoleConfig.endpoints, tempEndpoint];
            // If it's the first one, make it active automatically
            if (newEndpoints.length === 1) {
                newActiveId = tempEndpoint.id;
            }
        }

        return {
            ...prev,
            [activeTab]: {
                ...currentRoleConfig,
                endpoints: newEndpoints,
                activeEndpointId: newActiveId
            }
        };
    });
    setEditingId(null);
    setTempEndpoint(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTempEndpoint(null);
  };

  // --- Render Helpers ---

  const getRoleLabel = (role: AgentRole) => {
    switch(role) {
      case AgentRole.PLANNER: return "策划 (Planner)";
      case AgentRole.WRITER: return "作家 (Writer)";
      case AgentRole.EDITOR: return "润色 (Editor)";
      case AgentRole.ILLUSTRATOR: return "插画 (Illustrator)";
    }
  };

  const getRoleIcon = (role: AgentRole) => {
    switch(role) {
      case AgentRole.PLANNER: return "psychology";
      case AgentRole.WRITER: return "edit_note";
      case AgentRole.EDITOR: return "rate_review";
      case AgentRole.ILLUSTRATOR: return "image";
    }
  };

  const getRoleDescription = (role: AgentRole) => {
      switch(role) {
          case AgentRole.PLANNER: return "负责宏观剧情规划、世界观架构及逻辑一致性决策。";
          case AgentRole.WRITER: return "负责具体章节内容的撰写、场景描绘及对话生成。";
          case AgentRole.EDITOR: return "负责文本润色、错别字检查及风格统一。";
          case AgentRole.ILLUSTRATOR: return "负责为章节或角色生成视觉概念图。";
      }
  };

  // --- Render Views ---

  const renderEndpointList = () => {
    const roleConfig = configs[activeTab];

    return (
        <div className="space-y-4">
             {/* Header Info */}
             <div className="bg-primary/5 border border-primary/10 rounded-xl p-4 flex items-start gap-3">
                <span className="material-symbols-outlined text-primary mt-0.5">info</span>
                <p className="text-xs text-gray-300 leading-relaxed">
                    {getRoleDescription(activeTab)} <br/>
                    <span className="opacity-60">您可以配置多个 API 来源，并在需要时切换主要使用的模型。</span>
                </p>
            </div>

            {/* List */}
            <div className="space-y-3">
                {roleConfig.endpoints.map(endpoint => (
                    <div 
                        key={endpoint.id}
                        className={`group relative flex flex-col gap-3 p-4 rounded-xl border transition-all ${
                            roleConfig.activeEndpointId === endpoint.id 
                            ? 'bg-surface-highlight/30 border-primary/50 shadow-[0_0_15px_rgba(99,102,241,0.1)]' 
                            : 'bg-surface-dark border-surface-highlight hover:border-surface-highlight/80'
                        }`}
                    >
                        <div className="flex justify-between items-start">
                             <div className="flex items-center gap-3">
                                 <div className={`size-4 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                                     roleConfig.activeEndpointId === endpoint.id 
                                     ? 'border-primary bg-primary' 
                                     : 'border-text-secondary hover:border-white'
                                 }`} onClick={() => handleSetActive(endpoint.id)}>
                                     {roleConfig.activeEndpointId === endpoint.id && <div className="size-1.5 bg-white rounded-full"></div>}
                                 </div>
                                 <div>
                                     <h4 className={`text-sm font-bold ${roleConfig.activeEndpointId === endpoint.id ? 'text-white' : 'text-gray-300'}`}>{endpoint.name}</h4>
                                     <div className="flex items-center gap-2 mt-1">
                                         <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-highlight text-text-secondary border border-white/5 uppercase">{endpoint.provider}</span>
                                         <span className="text-[10px] text-text-secondary font-mono truncate max-w-[200px]">{endpoint.model}</span>
                                     </div>
                                 </div>
                             </div>
                             <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                 <button onClick={() => handleEdit(endpoint)} className="p-1.5 rounded-lg hover:bg-surface-highlight text-text-secondary hover:text-white transition-colors" title="编辑">
                                     <span className="material-symbols-outlined text-sm">edit</span>
                                 </button>
                                 <button onClick={() => handleDelete(endpoint.id)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-text-secondary hover:text-red-400 transition-colors" title="删除">
                                     <span className="material-symbols-outlined text-sm">delete</span>
                                 </button>
                             </div>
                        </div>
                    </div>
                ))}

                <button 
                    onClick={handleAddNew}
                    className="w-full py-3 border-2 border-dashed border-surface-highlight rounded-xl text-text-secondary hover:text-white hover:border-primary/50 hover:bg-surface-highlight/20 transition-all flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider"
                >
                    <span className="material-symbols-outlined text-sm">add</span> 添加新的 API
                </button>
            </div>
        </div>
    );
  };

  const renderEditForm = () => {
      if (!tempEndpoint) return null;

      const handleFieldChange = (key: keyof ApiEndpoint, value: string) => {
          setTempEndpoint(prev => prev ? ({ ...prev, [key]: value }) : null);
      };

      return (
          <div className="flex flex-col h-full">
               <div className="flex items-center gap-2 mb-6">
                   <button onClick={handleCancelEdit} className="text-text-secondary hover:text-white">
                       <span className="material-symbols-outlined">arrow_back</span>
                   </button>
                   <h3 className="text-white font-bold">{editingId && !configs[activeTab].endpoints.find(e => e.id === editingId) ? '添加 API' : '编辑 API'}</h3>
               </div>

               <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                   <div>
                        <label className="block text-xs font-bold text-text-secondary uppercase mb-2">配置名称 (Alias)</label>
                        <input 
                            type="text" 
                            value={tempEndpoint.name}
                            onChange={(e) => handleFieldChange('name', e.target.value)}
                            className="w-full bg-surface-dark border border-surface-highlight rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all"
                            placeholder="例如：我的 NVIDIA 主力"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-text-secondary uppercase mb-2">提供商 (Provider)</label>
                        <div className="grid grid-cols-2 gap-3 mb-2">
                             {['NVIDIA', 'OpenAI', 'Aliyun', 'Custom'].map(p => (
                                 <div 
                                    key={p} 
                                    onClick={() => handleFieldChange('provider', p)}
                                    className={`cursor-pointer px-3 py-2.5 rounded-lg border text-xs font-medium text-center transition-all ${
                                        tempEndpoint.provider === p 
                                        ? 'bg-primary/20 border-primary text-primary' 
                                        : 'bg-surface-dark border-surface-highlight text-text-secondary hover:border-text-secondary'
                                    }`}
                                 >
                                     {p === 'Aliyun' ? '阿里云 (Aliyun)' : p}
                                 </div>
                             ))}
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-text-secondary uppercase mb-2">Base URL</label>
                        <input 
                            type="text" 
                            value={tempEndpoint.baseUrl}
                            onChange={(e) => handleFieldChange('baseUrl', e.target.value)}
                            className="w-full bg-surface-dark border border-surface-highlight rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all font-mono"
                            placeholder="https://api.example.com/v1"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-text-secondary uppercase mb-2">API Key</label>
                        <div className="relative">
                            <input 
                                type="password" 
                                value={tempEndpoint.apiKey}
                                onChange={(e) => handleFieldChange('apiKey', e.target.value)}
                                className="w-full bg-surface-dark border border-surface-highlight rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all font-mono"
                                placeholder="sk-..."
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-text-secondary uppercase mb-2">模型名称 (Model ID)</label>
                        <input 
                            type="text" 
                            value={tempEndpoint.model}
                            onChange={(e) => handleFieldChange('model', e.target.value)}
                            className="w-full bg-surface-dark border border-surface-highlight rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all font-mono"
                            placeholder="gpt-4o / meta/llama3-70b-instruct"
                        />
                        <p className="text-[10px] text-text-secondary mt-1">请确保模型ID与所选提供商匹配。</p>
                    </div>
               </div>

               <div className="pt-4 mt-2 border-t border-surface-highlight flex justify-end gap-3">
                   <button onClick={handleCancelEdit} className="px-4 py-2 rounded-lg text-sm text-text-secondary hover:text-white">取消</button>
                   <button onClick={handleSaveEndpoint} className="px-6 py-2 rounded-lg text-sm bg-primary hover:bg-indigo-500 text-white font-bold shadow-glow">确认保存</button>
               </div>
          </div>
      );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
      
      {/* Modal Content */}
      <div className="relative w-full max-w-4xl bg-surface-dark border border-surface-highlight rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row h-[85vh] max-h-[650px]">
        
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-background-dark border-r border-surface-highlight flex flex-col shrink-0 overflow-y-auto max-h-[150px] md:max-h-none">
          <div className="p-5 border-b border-surface-highlight flex items-center gap-2 sticky top-0 bg-background-dark z-10">
             <div className="size-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-xl">settings_ethernet</span>
             </div>
             <h2 className="font-bold text-white">API 编排</h2>
          </div>
          <div className="flex-1 p-2 space-y-1">
            {Object.values(AgentRole).map(role => (
              <button
                key={role}
                onClick={() => { setActiveTab(role); setEditingId(null); setTempEndpoint(null); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeTab === role 
                    ? 'bg-primary text-white shadow-glow font-medium' 
                    : 'text-text-secondary hover:bg-surface-highlight/50 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-lg">{getRoleIcon(role)}</span>
                <span className="text-sm">{getRoleLabel(role)}</span>
                {configs[role].enabled && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]"></div>}
              </button>
            ))}
          </div>
          <div className="p-4 text-[10px] text-text-secondary text-center border-t border-surface-highlight/50 hidden md:block">
             支持多 API 源切换与负载均衡配置
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col bg-[#151421] min-h-0">
            {/* Top Bar */}
            <div className="p-6 border-b border-surface-highlight flex justify-between items-center shrink-0">
                <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        {getRoleLabel(activeTab)}
                        {activeTab === AgentRole.PLANNER && <span className="text-[10px] bg-warning/20 text-warning px-2 py-0.5 rounded border border-warning/30 hidden sm:inline">核心决策</span>}
                    </h3>
                    <p className="text-text-secondary text-xs mt-1 hidden sm:block">管理该角色的 AI 后端连接配置</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className={`text-xs ${configs[activeTab].enabled ? 'text-green-400' : 'text-text-secondary'}`}>
                        {configs[activeTab].enabled ? '已启用' : '已禁用'}
                    </span>
                    <button 
                        onClick={handleToggleEnabled}
                        className={`w-10 h-5 rounded-full relative transition-colors ${configs[activeTab].enabled ? 'bg-green-500' : 'bg-surface-highlight'}`}
                    >
                        <div className={`absolute top-1 bottom-1 w-3 bg-white rounded-full transition-all ${configs[activeTab].enabled ? 'left-6' : 'left-1'}`}></div>
                    </button>
                </div>
            </div>

            {/* Content (List or Form) */}
            <div className="flex-1 overflow-y-auto p-6 relative custom-scrollbar">
                 {editingId !== null ? renderEditForm() : renderEndpointList()}
            </div>

            {/* Footer */}
            {editingId === null && (
                <div className="p-6 border-t border-surface-highlight flex justify-end gap-3 bg-surface-dark/50 shrink-0">
                    <button 
                        onClick={onClose}
                        className="px-6 py-2 rounded-lg text-sm bg-primary hover:bg-indigo-500 text-white font-bold shadow-glow transition-all"
                    >
                        完成设置
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ApiSettingsModal;
