import React, { useState, useEffect } from 'react';
import { AgentType, Highlight, AnalysisResult, SubmissionCheckResult, VerificationResult } from '../types';
import { ICONS } from '../constants';
import { checkRigor, performAnalysis, runPreSubmissionChecks, verifyLiterature } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AgentPanelProps {
  activeAgent: AgentType;
  editorContent: string;
  onUpdateHighlights: (highlights: Highlight[]) => void;
  currentHighlights: Highlight[];
}

export const AgentPanel: React.FC<AgentPanelProps> = ({ activeAgent, editorContent, onUpdateHighlights, currentHighlights }) => {
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [submissionResult, setSubmissionResult] = useState<SubmissionCheckResult | null>(null);
  const [litVerification, setLitVerification] = useState<VerificationResult[]>([]);
  const [query, setQuery] = useState("");

  // Effect to auto-run agents when the tab switches (Active Supervisor Mode)
  useEffect(() => {
    const autoRun = async () => {
        setLoading(true);
        try {
            if (activeAgent === AgentType.RIGOR) {
                const highlights = await checkRigor(editorContent);
                onUpdateHighlights(highlights);
            } else if (activeAgent === AgentType.PRE_SUBMISSION) {
                const result = await runPreSubmissionChecks(editorContent);
                setSubmissionResult(result);
                // Convert submission errors to highlights for the editor
                const errorsAsHighlights: Highlight[] = result.criticalErrors.map((err, idx) => ({
                    id: `pre-${idx}`,
                    text: err.type === 'blind-review' ? "Dr. Ahmet Yılmaz" : "Etik Beyan Eksik", // Hardcoded mapping for demo purpose
                    type: 'error' as const,
                    agent: AgentType.PRE_SUBMISSION,
                    message: err.description,
                    suggestion: "Remove author name"
                })).filter(h => editorContent.includes(h.text)); // Only add if text exists
                onUpdateHighlights(errorsAsHighlights);
            } else if (activeAgent === AgentType.LITERATURE) {
                const results = await verifyLiterature(editorContent);
                setLitVerification(results);
                 const litHighlights: Highlight[] = results.map((res, idx) => ({
                    id: `lit-${idx}`,
                    text: res.claim.substring(0, 30), // Heuristic match
                    type: (res.status === 'verified' ? 'success' : 'warning') as 'success' | 'warning',
                    agent: AgentType.LITERATURE,
                    message: res.status === 'verified' ? `Verified: ${res.source}` : `Discrepancy: ${res.correction}`,
                })).filter(h => editorContent.includes(h.text)); // In a real app, strict offset matching is needed
                
                // For demo, manually mapping specific phrases based on the known text
                const demoHighlights: Highlight[] = [];
                results.forEach((res, idx) => {
                    if (res.claim.includes("65%")) {
                         demoHighlights.push({
                            id: `lit-${idx}`,
                            text: "65% of undergraduates have utilized generative AI",
                            type: 'success',
                            agent: AgentType.LITERATURE,
                            message: "Verified by Miller (2023)"
                         });
                    }
                    if (res.claim.includes("15%")) {
                        demoHighlights.push({
                            id: `lit-${idx}`,
                            text: "15% lower on creativity metrics",
                            type: 'warning',
                            agent: AgentType.LITERATURE,
                            message: "Discrepancy Detected: Johnson (2024) states 22%",
                            suggestion: "22% lower"
                         });
                    }
                });
                onUpdateHighlights(demoHighlights);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    // Trigger auto-run
    autoRun();
    
    // Cleanup highlights when switching away if desired, 
    // but keeping them persists the "state" of the document.
  }, [activeAgent, editorContent]);

  const handleAnalysisSubmit = async () => {
      if (!query) return;
      setLoading(true);
      const res = await performAnalysis(query, editorContent);
      setAnalysisResult(res);
      setLoading(false);
  };

  const renderHeader = (title: string, sub: string, icon: string, colorClass: string) => (
    <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-primary flex items-center gap-2">
                <span className={`material-symbols-outlined ${colorClass}`}>{icon}</span>
                {title}
            </h2>
            <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-bold border border-green-200 animate-pulse">
                Live
            </span>
        </div>
        <p className="text-secondary text-sm leading-snug">{sub}</p>
    </div>
  );

  return (
    <aside className="w-[400px] bg-white border-l border-gray-200 flex flex-col shrink-0 h-full overflow-hidden shadow-xl z-20">
      
      {/* RIGOR AGENT UI */}
      {activeAgent === AgentType.RIGOR && (
        <>
            {renderHeader("AI Titizlik Ajanı", "İstatistiksel raporlama ve APA standartları kontrol ediliyor.", ICONS.RIGOR, "text-blue-600")}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {loading ? <div className="text-sm text-gray-500 flex gap-2"><span className="animate-spin material-symbols-outlined">sync</span>Analyzing rigor...</div> : null}
                
                {currentHighlights.filter(h => h.agent === AgentType.RIGOR).length === 0 && !loading && (
                    <div className="text-green-600 bg-green-50 p-4 rounded-lg text-sm border border-green-200 flex items-center gap-2">
                        <span className="material-symbols-outlined">check_circle</span>
                        No rigor issues found.
                    </div>
                )}

                {currentHighlights.filter(h => h.agent === AgentType.RIGOR).map(h => (
                    <div key={h.id} className="bg-white border border-blue-100 rounded-lg p-4 shadow-sm flex flex-col gap-2 hover:border-blue-300 transition-colors">
                        <div className="flex items-start gap-3">
                             <div className="size-8 bg-blue-50 text-blue-600 rounded flex items-center justify-center shrink-0">
                                <span className="material-symbols-outlined text-[18px]">analytics</span>
                             </div>
                             <div>
                                 <p className="text-sm font-bold text-gray-800">APA Formatting Issue</p>
                                 <p className="text-xs text-gray-500 mt-1">"{h.text}"</p>
                             </div>
                        </div>
                        <div className="pl-11">
                            <p className="text-sm text-gray-700">{h.message}</p>
                            {h.suggestion && (
                                <button className="mt-2 w-full text-xs bg-blue-600 text-white py-1.5 rounded hover:bg-blue-700 transition flex items-center justify-center gap-1">
                                    <span className="material-symbols-outlined text-[14px]">auto_fix_high</span>
                                    Apply: {h.suggestion}
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </>
      )}

      {/* ANALYSIS AGENT UI */}
      {activeAgent === AgentType.ANALYSIS && (
        <>
            {renderHeader("Ölçeklenebilir Analiz", "Dataset: Census_2024_Final.csv (12.4 GB)", ICONS.ANALYSIS, "text-purple-600")}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {/* Chat Interface */}
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold uppercase text-gray-500">Ask your data</label>
                    <div className="relative">
                        <textarea 
                            className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none resize-none h-24"
                            placeholder="e.g., Calculate correlation between Avg_Temp and Population..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                        <button 
                            onClick={handleAnalysisSubmit}
                            disabled={loading}
                            className="absolute bottom-2 right-2 bg-purple-600 text-white p-2 rounded-lg hover:bg-purple-700 disabled:opacity-50"
                        >
                            <span className="material-symbols-outlined text-[18px]">{loading ? 'sync' : 'send'}</span>
                        </button>
                    </div>
                </div>

                {/* Results */}
                {analysisResult && (
                    <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm mt-4">
                        <div className="bg-gray-50 p-3 border-b border-gray-200">
                             <h4 className="text-sm font-bold text-gray-700">Analysis Result</h4>
                        </div>
                        <div className="p-4">
                            <p className="text-sm text-gray-600 mb-4">{analysisResult.summary}</p>
                            
                            {analysisResult.chartData && analysisResult.chartData.length > 0 && (
                                <div className="h-48 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={analysisResult.chartData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                            <XAxis dataKey="name" tick={{fontSize: 10}} />
                                            <YAxis tick={{fontSize: 10}} />
                                            <Tooltip />
                                            <Bar dataKey="value" fill="#9333ea" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {analysisResult.sqlQuery && (
                                <div className="mt-4 bg-gray-900 text-gray-300 p-2 rounded text-xs font-mono">
                                    {analysisResult.sqlQuery}
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-2 mt-4">
                                <button className="flex items-center justify-center gap-2 py-2 bg-white border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">
                                    <span className="material-symbols-outlined text-[16px]">add_circle</span> Insert Chart
                                </button>
                                <button className="flex items-center justify-center gap-2 py-2 bg-white border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">
                                    <span className="material-symbols-outlined text-[16px]">table_chart</span> Insert Table
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
      )}

      {/* PRE-SUBMISSION AGENT UI */}
      {activeAgent === AgentType.PRE_SUBMISSION && (
        <>
             {renderHeader("Yayın Öncesi Kontrol", "Desk Rejection risk analizi yapılıyor.", ICONS.PRE_SUBMISSION, "text-red-600")}
             <div className="flex-1 overflow-y-auto p-0">
                {loading && <div className="p-6 text-sm text-gray-500">Scanning document structure...</div>}
                
                {submissionResult && (
                    <>
                        {/* Score Card */}
                        <div className="px-6 py-6 bg-gray-50 border-b border-gray-200">
                            <div className="flex justify-between items-end mb-2">
                                <div>
                                    <p className="text-xs uppercase font-bold text-gray-500">Kabul Edilme Olasılığı</p>
                                    <div className="flex items-baseline gap-1">
                                        <span className={`text-4xl font-bold ${submissionResult.score > 80 ? 'text-green-600' : 'text-orange-500'}`}>
                                            {submissionResult.score}
                                        </span>
                                        <span className="text-gray-400">/100</span>
                                    </div>
                                </div>
                                {/* Simple CSS Gauge */}
                                <div className="size-12 rounded-full border-4 border-gray-200 border-t-green-500 relative transform -rotate-45"></div>
                            </div>
                            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                <div className="h-full bg-green-500 transition-all duration-1000" style={{width: `${submissionResult.score}%`}}></div>
                            </div>
                        </div>

                        {/* Critical Errors List */}
                        <div className="p-6">
                            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <span className="material-symbols-outlined text-red-500">error</span>
                                Kritik Hatalar ({submissionResult.criticalErrors.length})
                            </h3>
                            
                            <div className="space-y-3">
                                {submissionResult.criticalErrors.map((err, idx) => (
                                    <div key={idx} className="bg-white border border-red-100 rounded-lg p-3 shadow-sm flex gap-3 relative overflow-hidden group hover:border-red-300 transition-all">
                                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>
                                        <div className="mt-1">
                                            <span className="material-symbols-outlined text-red-500 text-[20px]">
                                                {err.type === 'blind-review' ? ICONS.PERSON_OFF : ICONS.GAVEL}
                                            </span>
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start">
                                                <h4 className="text-sm font-bold text-gray-800">{err.title}</h4>
                                                <button className="text-xs text-blue-600 font-bold hover:underline">Düzelt</button>
                                            </div>
                                            <p className="text-xs text-gray-600 mt-1">{err.description}</p>
                                        </div>
                                    </div>
                                ))}
                                {submissionResult.criticalErrors.length === 0 && (
                                    <p className="text-sm text-gray-500 italic">No critical errors found. Great job!</p>
                                )}
                            </div>
                        </div>
                    </>
                )}
             </div>
        </>
      )}

      {/* LITERATURE AGENT UI */}
      {activeAgent === AgentType.LITERATURE && (
        <>
            {renderHeader("Literatür Etkileşimi", "Kaynak PDF'ler ile çapraz doğrulama.", ICONS.LITERATURE, "text-indigo-600")}
             <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3 text-xs text-indigo-800 mb-4">
                    <div className="flex items-center gap-2 mb-2 font-bold">
                        <span className="material-symbols-outlined text-[16px]">library_books</span>
                        Active Sources (2)
                    </div>
                    <div className="flex gap-2">
                        <span className="bg-white px-2 py-1 rounded border border-indigo-200">Miller_2023.pdf</span>
                        <span className="bg-white px-2 py-1 rounded border border-indigo-200">Johnson_2024.pdf</span>
                    </div>
                </div>

                {loading ? <div className="text-sm text-gray-500">Verifying citations...</div> : null}

                {litVerification.map((item, idx) => (
                    <div key={idx} className={`border rounded-xl p-4 shadow-sm ${item.status === 'verified' ? 'bg-green-50/50 border-green-200' : 'bg-red-50/50 border-red-200'}`}>
                        <div className="flex justify-between items-center mb-2">
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${item.status === 'verified' ? 'text-green-700' : 'text-red-700'}`}>
                                {item.status === 'verified' ? 'Claim Verified' : 'Discrepancy Detected'}
                            </span>
                            <span className="text-[10px] text-gray-400">100% Confidence</span>
                        </div>
                        
                        <div className="flex gap-2 items-start mb-2">
                            <span className={`material-symbols-outlined text-[20px] ${item.status === 'verified' ? 'text-green-600' : 'text-red-600'}`}>
                                {item.status === 'verified' ? ICONS.CHECK : ICONS.WARNING}
                            </span>
                            <p className="text-xs text-gray-800 italic">"{item.claim}"</p>
                        </div>

                        {item.status === 'disputed' && (
                             <div className="bg-white p-2 rounded border border-red-100 mt-2">
                                <p className="text-xs text-gray-600">
                                    <span className="font-bold">Fact:</span> {item.correction}
                                </p>
                                <button className="mt-2 w-full bg-red-600 text-white text-xs font-bold py-1.5 rounded hover:bg-red-700">
                                    Apply Fix
                                </button>
                             </div>
                        )}
                         {item.status === 'verified' && (
                             <div className="mt-2 flex gap-2">
                                <button className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded hover:bg-gray-100">View Source</button>
                             </div>
                        )}
                    </div>
                ))}
             </div>
        </>
      )}

      {/* Footer Status */}
      <div className="p-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 flex justify-between items-center">
          <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span>Agent Active</span>
          </div>
          <span>v2.1</span>
      </div>
    </aside>
  );
};