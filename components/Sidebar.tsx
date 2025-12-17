import React, { useRef } from 'react';
import { AgentType } from '../types';
import { ICONS } from '../constants';

interface SidebarProps {
  activeAgent: AgentType;
  setActiveAgent: (agent: AgentType) => void;
  onNewFile?: () => void;
  onFileUpload?: (file: File) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeAgent, setActiveAgent, onNewFile, onFileUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const navItems = [
    { type: AgentType.RIGOR, icon: ICONS.RIGOR, label: "Rigor Agent" },
    { type: AgentType.ANALYSIS, icon: ICONS.ANALYSIS, label: "Analysis" },
    { type: AgentType.PRE_SUBMISSION, icon: ICONS.PRE_SUBMISSION, label: "Checks" },
    { type: AgentType.LITERATURE, icon: ICONS.LITERATURE, label: "Literature" },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        if (onFileUpload) {
            onFileUpload(e.target.files[0]);
        }
    }
    // Reset value so same file can be selected again
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col justify-between hidden md:flex shrink-0 z-30">
      <div className="p-4 flex flex-col gap-6">
        {/* App Branding & Buttons */}
        <div className="flex flex-col gap-4">
            <div className="px-2">
                <h1 className="text-xl font-extrabold text-primary tracking-tight flex items-center gap-2">
                    <span className="text-blue-600 material-symbols-outlined">school</span>
                    Akademik Ajan
                </h1>
                <p className="text-xs text-secondary font-medium ml-8">Ekosistem v2.1</p>
            </div>

            <div className="flex flex-col gap-2">
                <button 
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        if (onNewFile) onNewFile();
                    }}
                    className="flex items-center justify-center gap-2 w-full bg-primary text-white py-3 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-md group active:scale-95"
                >
                    <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">add_circle</span>
                    Yeni Dosya
                </button>
                
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept=".docx,.txt,.md" 
                    className="hidden" 
                />
                
                <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center justify-center gap-2 w-full bg-white text-gray-700 border border-gray-200 py-3 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all group active:scale-95"
                >
                    <span className="material-symbols-outlined text-[20px] text-gray-500 group-hover:text-gray-900">folder_open</span>
                    Mevcut Dosya
                </button>
            </div>
        </div>

        <div className="h-px bg-gray-100 mx-2"></div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1">
            <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Agents</div>
            {navItems.map((item) => (
                <button
                    key={item.type}
                    type="button"
                    onClick={() => setActiveAgent(item.type)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group ${
                        activeAgent === item.type 
                        ? 'bg-blue-50 text-blue-700 font-medium' 
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                >
                    <span className={`material-symbols-outlined text-[20px] ${activeAgent === item.type ? 'fill-1' : ''}`}>
                        {item.icon}
                    </span>
                    <span className="text-sm">{item.label}</span>
                    {activeAgent === item.type && (
                         <span className="ml-auto size-1.5 rounded-full bg-blue-600"></span>
                    )}
                </button>
            ))}
        </nav>

        {/* Static Nav for completeness */}
        <div className="px-2 mt-4">
             <div className="px-1 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Project</div>
             <div className="flex flex-col gap-1">
                <button type="button" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50">
                    <span className="material-symbols-outlined text-[18px]">folder_open</span>
                    <span className="text-sm">Files</span>
                </button>
                <button type="button" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50">
                     <span className="material-symbols-outlined text-[18px]">format_list_bulleted</span>
                     <span className="text-sm">Outline</span>
                 </button>
             </div>
        </div>
      </div>

      {/* Bottom Promo / Token Usage */}
      <div className="p-4 border-t border-gray-200">
         <div className="bg-blue-50 p-3 rounded-lg flex gap-3 items-start border border-blue-100">
             <span className="material-symbols-outlined text-blue-600 text-[20px]">auto_awesome</span>
             <div className="flex flex-col gap-1 w-full">
                 <p className="text-xs font-bold text-blue-900">AI Tokens: 85% used</p>
                 <div className="w-full bg-blue-200 h-1.5 rounded-full overflow-hidden">
                     <div className="bg-blue-600 h-full w-[85%] rounded-full"></div>
                 </div>
             </div>
         </div>
      </div>
    </aside>
  );
};