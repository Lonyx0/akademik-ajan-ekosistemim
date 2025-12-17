export enum AgentType {
  RIGOR = 'RIGOR',
  ANALYSIS = 'ANALYSIS',
  PRE_SUBMISSION = 'PRE_SUBMISSION',
  LITERATURE = 'LITERATURE'
}

export interface Highlight {
  id: string;
  text: string;
  type: 'error' | 'warning' | 'info' | 'success';
  agent: AgentType;
  message: string;
  suggestion?: string;
  start?: number; // Simplified position tracking
}

export interface AnalysisChartData {
  name: string;
  value: number;
  secondary?: number;
}

export interface AnalysisResult {
  summary: string;
  chartData?: AnalysisChartData[];
  chartType?: 'bar' | 'line' | 'scatter';
  sqlQuery?: string;
}

export interface VerificationResult {
  claim: string;
  status: 'verified' | 'disputed' | 'missing';
  source: string;
  confidence: number;
  correction?: string;
}

export interface SubmissionCheckResult {
  score: number;
  criticalErrors: {
    title: string;
    description: string;
    type: 'blind-review' | 'ethics' | 'formatting';
  }[];
  warnings: string[];
}