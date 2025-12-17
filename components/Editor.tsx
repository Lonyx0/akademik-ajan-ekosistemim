import React, { useRef, useEffect } from 'react';
import { AgentType, Highlight } from '../types';
import { ICONS } from '../constants';

interface EditorProps {
  content: string;
  setContent: (text: string) => void;
  highlights: Highlight[];
  setHighlights: (h: Highlight[]) => void;
  activeAgent: AgentType;
}

export const Editor: React.FC<EditorProps> = ({ content, setContent, highlights, setHighlights, activeAgent }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [content, highlights]);

  // If there are highlights, we are in "Review Mode" (read-only with popups)
  // If no highlights, we are in "Edit Mode" (textarea)
  const isReviewMode = highlights.length > 0;

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };

  const switchToEditMode = () => {
    setHighlights([]);
  };

  const renderHighlightedContent = () => {
    let lastIndex = 0;
    const elements: React.ReactNode[] = [];
    
    const sortedHighlights = [...highlights].map(h => ({
        ...h,
        index: content.indexOf(h.text)
    })).filter(h => h.index !== -1).sort((a, b) => a.index - b.index);

    sortedHighlights.forEach((h, i) => {
        if (h.index > lastIndex) {
            elements.push(<span key={`text-${i}`}>{content.substring(lastIndex, h.index)}</span>);
        }
        
        let highlightColor = "";
        switch(h.type) {
            case 'error': highlightColor = "bg-red-100 border-b-2 border-red-400"; break;
            case 'warning': highlightColor = "bg-orange-100 border-b-2 border-orange-400"; break;
            case 'success': highlightColor = "bg-green-100 border-b-2 border-green-500"; break;
            case 'info': highlightColor = "bg-blue-100 border-b-2 border-blue-400"; break;
        }

        elements.push(
            <span key={h.id} className={`relative group cursor-pointer ${highlightColor} px-0.5 rounded`}>
                {h.text}
                <span className="absolute z-50 hidden group-hover:flex flex-col bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-white rounded-lg shadow-xl border border-gray-200 text-sm animate-in fade-in slide-in-from-bottom-2">
                    <span className="font-bold mb-1 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">{ICONS.AUTO_FIX}</span>
                        {h.agent}
                    </span>
                    <span className="text-gray-600 mb-2">{h.message}</span>
                    {h.suggestion && (
                        <div className="bg-gray-50 p-2 rounded text-xs font-mono border border-gray-200">
                             Suggested: <span className="font-bold text-green-600">{h.suggestion}</span>
                        </div>
                    )}
                </span>
            </span>
        );
        lastIndex = h.index + h.text.length;
    });

    if (lastIndex < content.length) {
        elements.push(<span key="text-end">{content.substring(lastIndex)}</span>);
    }

    return (
        <div 
            onClick={switchToEditMode}
            className="whitespace-pre-wrap cursor-text min-h-[500px]"
            title="Click to edit text"
        >
            {elements}
        </div>
    );
  };

  return (
    <div className="w-full max-w-[850px] bg-white shadow-sm min-h-[1000px] p-12 sm:p-16 rounded-sm border border-gray-200 mx-auto transition-all relative">
      
      {/* Mode Indicator */}
      <div className="absolute top-4 right-8 text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
          {isReviewMode ? (
              <>
                <span className="material-symbols-outlined text-sm text-blue-500">visibility</span>
                Review Mode (Click text to edit)
              </>
          ) : (
              <>
                 <span className="material-symbols-outlined text-sm text-green-500">edit</span>
                 Writing Mode
              </>
          )}
      </div>

      <h1 className="text-3xl font-bold text-primary mb-6 leading-tight">
        Akademik Çalışma Taslağı
      </h1>
      
      <div className="editor-content text-gray-800">
        {isReviewMode ? (
            renderHighlightedContent()
        ) : (
            <textarea
                ref={textareaRef}
                value={content}
                onChange={handleTextChange}
                className="w-full h-full resize-none outline-none bg-transparent placeholder-gray-300 overflow-hidden"
                placeholder="Buraya yazmaya başlayın..."
                spellCheck={false}
            />
        )}
      </div>
      
      {/* Footer / Page Number */}
      <div className="mt-16 pt-8 border-t border-gray-100 text-center text-xs text-gray-400 font-mono">
         Page 1 of 12
      </div>
    </div>
  );
};