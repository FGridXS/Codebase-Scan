import OpenAI from 'openai';
import { ScanType, SecurityIssue, Severity } from '../models/types';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';

// SEC-012: maximum lengths for AI-returned string fields to prevent oversized payloads
const MAX_TITLE_LEN          = 200;
const MAX_DESCRIPTION_LEN    = 2000;
const MAX_RECOMMENDATION_LEN = 2000;
const MAX_CATEGORY_LEN       = 100;
const MAX_CWE_LEN            = 20;

interface AiIssue {
  line: number;
  severity: string;
  category: string;
  title: string;
  description: string;
  recommendation: string;
  cweId?: string;
}

function buildClient(lmStudioUrl: string): OpenAI {
  return new OpenAI({
    baseURL: `${lmStudioUrl}/v1`,
    apiKey: 'lm-studio', // LM Studio accepts any non-empty string
    timeout: 60000,
  });
}

function buildPrompt(code: string, scanType: ScanType, fileName: string): string {
  const language = scanType === 'csharp' ? 'C# .NET' : 'Angular/TypeScript';
  return `You are a senior security engineer performing a code security review.

Analyze the following ${language} code from file "${fileName}" for security vulnerabilities and code quality issues.

Look for:
- Security vulnerabilities (injection, XSS, authentication issues, insecure crypto, secrets, etc.)
- Sensitive data exposure
- Access control issues
- Dangerous API usage

Respond ONLY with a JSON array (no markdown, no explanation). Each item must have:
- "line": number (approximate line where the issue occurs, or 1 if unknown)
- "severity": "critical" | "high" | "medium" | "low" | "info"
- "category": string (e.g., "Injection", "XSS", "Cryptography", "Secrets", "Access Control")
- "title": string (short issue name)
- "description": string (what the issue is)
- "recommendation": string (how to fix it)
- "cweId": string (optional, e.g., "CWE-89")

If no issues are found, respond with an empty array: []

Code to analyze:
\`\`\`${scanType === 'csharp' ? 'csharp' : 'typescript'}
${code}
\`\`\``;
}

function parseSeverity(raw: string): Severity {
  const s = raw?.toLowerCase();
  if (s === 'critical') return 'critical';
  if (s === 'high')     return 'high';
  if (s === 'medium')   return 'medium';
  if (s === 'low')      return 'low';
  return 'info';
}

/** SEC-012: strip any non-printable / control characters and enforce max length. */
function sanitiseString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // strip control chars
    .trim()
    .slice(0, maxLen);
}

function extractJsonFromResponse(text: string): AiIssue[] {
  try {
    const parsed = JSON.parse(text.trim());
    if (Array.isArray(parsed)) return parsed;
  } catch {}

  const jsonMatch =
    text.match(/```(?:json)?\s*([\s\S]*?)```/) ||
    text.match(/(\[[\s\S]*\])/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[1].trim());
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }

  return [];
}

export async function analyzeFileWithAi(
  filePath: string,
  code: string,
  scanType: ScanType,
  lmStudioUrl: string,
  modelName: string,
  basePath: string
): Promise<SecurityIssue[]> {
  const client      = buildClient(lmStudioUrl);
  const fileName    = path.basename(filePath);
  const relativePath = path.relative(basePath, filePath).replace(/\\/g, '/');
  const prompt      = buildPrompt(code, scanType, fileName);

  let responseText = '';
  try {
    const completion = await client.chat.completions.create({
      model: modelName,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      max_tokens: 2048,
    });
    responseText = completion.choices[0]?.message?.content || '[]';
  } catch (err: any) {
    console.error(`[AI] Error analyzing ${fileName}:`, err.message);
    throw new Error(`LM Studio connection failed: ${err.message}`);
  }

  const rawIssues = extractJsonFromResponse(responseText);
  if (!rawIssues.length) return [];

  return rawIssues
    .filter((issue) => issue.title && issue.description)
    .map((issue): SecurityIssue => ({
      id:             uuidv4(),
      file:           filePath,
      relativePath,
      line:           typeof issue.line === 'number' && issue.line > 0 ? issue.line : 1,
      severity:       parseSeverity(issue.severity),
      // SEC-012: sanitise all string fields coming from the LLM
      category:       sanitiseString(issue.category, MAX_CATEGORY_LEN) || 'General',
      title:          sanitiseString(issue.title, MAX_TITLE_LEN),
      description:    sanitiseString(issue.description, MAX_DESCRIPTION_LEN),
      recommendation: sanitiseString(issue.recommendation, MAX_RECOMMENDATION_LEN) || 'Review and fix this issue.',
      cweId:          sanitiseString(issue.cweId, MAX_CWE_LEN) || undefined,
      source:         'ai',
    }));
}

export async function testLmStudioConnection(lmStudioUrl: string, modelName: string): Promise<boolean> {
  const client = buildClient(lmStudioUrl);
  try {
    await client.chat.completions.create({
      model: modelName,
      messages: [{ role: 'user', content: 'Hi' }],
      max_tokens: 5,
    });
    return true;
  } catch {
    return false;
  }
}
