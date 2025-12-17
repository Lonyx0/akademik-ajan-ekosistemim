import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { AgentPanel } from './components/AgentPanel';
import { AgentType, Highlight } from './types';
import { SAMPLE_TEXT, ICONS } from './constants';

// Declare mammoth on window for TS
declare global {
    interface Window {
        mammoth: any;
    }
}

const App: React.FC = () => {
  const [activeAgent, setActiveAgent] = useState<AgentType>(AgentType.RIGOR);
  const [content, setContent] = useState(SAMPLE_TEXT);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [fileName, setFileName] = useState("Akademik Çalışma.docx");

  // Function passed to sidebar/agents to update text decorations
  const updateHighlights = (newHighlights: Highlight[]) => {
    setHighlights(newHighlights);
  };

  const handleNewFile = () => {
    // Reset content and clear highlights immediately without blocking confirm
    setContent("Yeni Çalışma\n\nBuraya yazmaya başlayın...");
    setHighlights([]);
    setFileName("Yeni Çalışma.docx");
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    setFileName(file.name);
    setHighlights([]); // Clear previous analysis

    if (file.name.endsWith('.docx')) {
        const reader = new FileReader();
        reader.onload = async (e) => {
            const arrayBuffer = e.target?.result;
            if (arrayBuffer && window.mammoth) {
                try {
                    const result = await window.mammoth.extractRawText({ arrayBuffer: arrayBuffer });
                    setContent(result.value);
                    console.log("Messages from mammoth:", result.messages);
                } catch (error) {
                    console.error("Error reading Word file:", error);
                    alert("Dosya okunurken hata oluştu. Lütfen dosyanın bozuk olmadığından emin olun.");
                }
            } else if (!window.mammoth) {
                alert("Dosya okuyucu (Mammoth) yüklenemedi. Lütfen sayfayı yenileyin.");
            }
        };
        reader.readAsArrayBuffer(file);
    } else {
        // Fallback for text files
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result;
            if (typeof text === 'string') {
                setContent(text);
            }
        };
        reader.readAsText(file);
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* 1. Left Navigation */}
      <Sidebar 
        activeAgent={activeAgent} 
        setActiveAgent={setActiveAgent} 
        onNewFile={handleNewFile}
        onFileUpload={handleFileUpload}
      />

      {/* 2. Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-10">
            <div className="flex items-center gap-3">
                 <div className="md:hidden">
                    <span className="material-symbols-outlined">{ICONS.MENU}</span>
                 </div>
                 <div className="flex flex-col">
                     <h2 className="text-base font-bold text-primary">{fileName}</h2>
                     <span className="text-xs text-secondary">Otomatik kaydedildi</span>
                 </div>
            </div>
            <div className="flex items-center gap-2">
                 <button className="px-4 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-gray-800 transition-colors shadow-sm">
                    Paylaş
                 </button>
                 <div className="size-9 bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">account_circle</span>
                 </div>
            </div>
        </header>

        {/* Editor Wrapper */}
        <div className="flex-1 overflow-y-auto bg-gray-100 p-4 md:p-8 relative">
             <Editor 
                content={content} 
                setContent={setContent} 
                highlights={highlights}
                setHighlights={setHighlights}
                activeAgent={activeAgent}
             />
        </div>
      </main>

      {/* 3. Right Agent Panel */}
      <AgentPanel 
        activeAgent={activeAgent}
        editorContent={content}
        onUpdateHighlights={updateHighlights}
        currentHighlights={highlights}
      />
    </div>
  );
};

export default App;