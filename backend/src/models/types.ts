export type ScanType = 'csharp' | 'angular';
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type IssueSource = 'static' | 'ai' | 'complexity';

export interface ScanConfig {
  folderPath: string;
  scanType: ScanType;
  includeComplexity: boolean;
  useAiAnalysis: boolean;
  maxFileSizeKb: number;
  lmStudioUrl: string;
  modelName: string;
}

export interface SecurityIssue {
  id: string;
  file: string;
  relativePath: string;
  line: number;
  endLine?: number;
  column?: number;
  severity: Severity;
  category: string;
  title: string;
  description: string;
  codeSnippet?: string;
  recommendation: string;
  cweId?: string;
  owaspCategory?: string;
  source: IssueSource;
}

export interface ScanSummary {
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
  total: number;
}

export interface ScanResult {
  id: string;
  scanType: ScanType;
  folderPath: string;
  startTime: string;
  endTime: string;
  durationMs: number;
  totalFiles: number;
  scannedFiles: number;
  skippedFiles: number;
  issues: SecurityIssue[];
  summary: ScanSummary;
  topRisks: SecurityIssue[];
}

export interface ScanProgress {
  scanId: string;
  status: 'initializing' | 'scanning' | 'ai_analysis' | 'complete' | 'error';
  currentFile?: string;
  progress: number;
  filesProcessed: number;
  totalFiles: number;
  issuesFound: number;
  message?: string;
  error?: string;
}

export interface StaticRule {
  id: string;
  title: string;
  category: string;
  severity: Severity;
  description: string;
  pattern: RegExp;
  recommendation: string;
  cweId?: string;
  owaspCategory?: string;
  multiline?: boolean;
  /** Test pattern against the whole file content instead of line-by-line. */
  fileLevel?: boolean;
  /** When fileLevel is true, only flag the file if this pattern is ABSENT. */
  absentPattern?: RegExp;
}

export interface AiAnalysisRequest {
  filePath: string;
  code: string;
  scanType: ScanType;
  language: string;
}

export interface AiAnalysisResult {
  issues: Omit<SecurityIssue, 'id' | 'file' | 'relativePath'>[];
}
