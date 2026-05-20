import { StaticRule } from '../models/types';

export const ANGULAR_RULES: StaticRule[] = [
  // ─── DOM XSS ──────────────────────────────────────────────────────────────────
  {
    id: 'NG-SEC-001',
    title: 'Direct innerHTML Manipulation (XSS Risk)',
    category: 'XSS',
    severity: 'critical',
    pattern: /\.innerHTML\s*=|\.outerHTML\s*=/,
    description: 'Setting innerHTML directly bypasses Angular DomSanitizer and enables XSS.',
    recommendation: "Use Angular's [innerHTML] binding with DomSanitizer.sanitize(). Never assign raw HTML from user input.",
    cweId: 'CWE-79',
    owaspCategory: 'A03:2021 – Injection',
  },
  {
    id: 'NG-SEC-002',
    title: 'bypassSecurityTrustHtml Usage',
    category: 'XSS',
    severity: 'critical',
    pattern: /bypassSecurityTrustHtml\s*\(/,
    description: "DomSanitizer.bypassSecurityTrustHtml() marks HTML as trusted, disabling XSS protection.",
    recommendation: 'Avoid unless absolutely required. If used, ensure the content is fully controlled by the application — never from user input.',
    cweId: 'CWE-79',
    owaspCategory: 'A03:2021 – Injection',
  },
  {
    id: 'NG-SEC-003',
    title: 'bypassSecurityTrustResourceUrl Usage',
    category: 'XSS',
    severity: 'high',
    pattern: /bypassSecurityTrustResourceUrl\s*\(/,
    description: 'Marks a URL as trusted for resource loading, bypassing Angular security checks.',
    recommendation: 'Validate URLs against an allowlist before calling bypassSecurityTrustResourceUrl.',
    cweId: 'CWE-79',
    owaspCategory: 'A03:2021 – Injection',
  },
  {
    id: 'NG-SEC-004',
    title: 'bypassSecurityTrustScript Usage',
    category: 'XSS',
    severity: 'critical',
    pattern: /bypassSecurityTrustScript\s*\(/,
    description: 'Marks a script as trusted, completely bypassing Angular content security.',
    recommendation: 'Never use bypassSecurityTrustScript with user-provided content.',
    cweId: 'CWE-79',
    owaspCategory: 'A03:2021 – Injection',
  },
  {
    id: 'NG-SEC-005',
    title: 'bypassSecurityTrustUrl Usage',
    category: 'XSS',
    severity: 'high',
    pattern: /bypassSecurityTrustUrl\s*\(/,
    description: 'Marks a URL as trusted for href/src attributes, bypassing Angular security.',
    recommendation: 'Validate and sanitize URLs. Use a URL allowlist pattern.',
    cweId: 'CWE-79',
    owaspCategory: 'A03:2021 – Injection',
  },
  {
    id: 'NG-SEC-006',
    title: 'bypassSecurityTrustStyle Usage',
    category: 'XSS',
    severity: 'medium',
    pattern: /bypassSecurityTrustStyle\s*\(/,
    description: 'Marks CSS as trusted, which can allow CSS injection.',
    recommendation: 'Validate any dynamic CSS values. Prefer Angular style bindings over raw CSS injection.',
    cweId: 'CWE-79',
    owaspCategory: 'A03:2021 – Injection',
  },

  // ─── eval / dangerous JS ──────────────────────────────────────────────────────
  {
    id: 'NG-SEC-010',
    title: 'eval() Usage',
    category: 'Code Injection',
    severity: 'critical',
    pattern: /\beval\s*\(/,
    description: 'eval() executes arbitrary strings as JavaScript code, enabling code injection.',
    recommendation: 'Remove all uses of eval(). Use JSON.parse() for JSON data, or redesign the logic.',
    cweId: 'CWE-95',
    owaspCategory: 'A03:2021 – Injection',
  },
  {
    id: 'NG-SEC-011',
    title: 'document.write() Usage',
    category: 'XSS',
    severity: 'high',
    pattern: /document\.write\s*\(/,
    description: 'document.write() can introduce XSS vulnerabilities.',
    recommendation: 'Use DOM manipulation methods (createElement, appendChild) instead of document.write().',
    cweId: 'CWE-79',
    owaspCategory: 'A03:2021 – Injection',
  },
  {
    id: 'NG-SEC-012',
    title: 'new Function() Constructor Usage',
    category: 'Code Injection',
    severity: 'critical',
    pattern: /new Function\s*\(/,
    description: 'The Function constructor evaluates strings as code, similar to eval().',
    recommendation: 'Avoid new Function(). Refactor to use typed functions and proper control flow.',
    cweId: 'CWE-95',
    owaspCategory: 'A03:2021 – Injection',
  },

  // ─── Hardcoded Secrets ────────────────────────────────────────────────────────
  {
    id: 'NG-SEC-020',
    title: 'Hardcoded API Key',
    category: 'Secrets',
    severity: 'critical',
    pattern: /(apiKey|api_key|API_KEY)\s*[:=]\s*['"`][A-Za-z0-9\-_]{10,}/,
    description: 'API key hardcoded in frontend source code is exposed to all users.',
    recommendation: 'Use environment files (environment.ts) and ensure production builds use server-side proxies. Never expose secret keys in frontend code.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },
  {
    id: 'NG-SEC-021',
    title: 'Hardcoded Secret or Token',
    category: 'Secrets',
    severity: 'critical',
    pattern: /(secret|token|password|private_key)\s*[:=]\s*['"`][A-Za-z0-9+/=_\-]{8,}/i,
    description: 'Secret or token hardcoded in frontend source.',
    recommendation: 'All secrets should come from backend APIs. Frontend should only hold short-lived auth tokens in memory.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },

  // ─── Insecure HTTP ────────────────────────────────────────────────────────────
  {
    id: 'NG-SEC-030',
    title: 'Insecure HTTP URL (non-HTTPS)',
    category: 'Transport Security',
    severity: 'medium',
    pattern: /['"`]http:\/\/(?!localhost|127\.0\.0\.1)/,
    description: 'HTTP URLs transmit data unencrypted, enabling interception.',
    recommendation: 'Use HTTPS for all external API calls. Update all http:// URLs to https://.',
    cweId: 'CWE-319',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },

  // ─── Sensitive Data in localStorage/sessionStorage ───────────────────────────
  {
    id: 'NG-SEC-040',
    title: 'Sensitive Data in localStorage',
    category: 'Sensitive Data Storage',
    severity: 'high',
    pattern: /localStorage\.(setItem|getItem)\s*\(.*?(token|password|secret|key|auth)/i,
    description: 'Sensitive tokens or credentials stored in localStorage are accessible via XSS.',
    recommendation: 'Store auth tokens in memory or httpOnly cookies. Avoid localStorage for sensitive data.',
    cweId: 'CWE-922',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },
  {
    id: 'NG-SEC-041',
    title: 'Token Stored in sessionStorage',
    category: 'Sensitive Data Storage',
    severity: 'medium',
    pattern: /sessionStorage\.(setItem|getItem)\s*\(.*?(token|password|secret|auth)/i,
    description: 'Auth tokens in sessionStorage are readable by any JavaScript on the page.',
    recommendation: 'Use httpOnly cookies for auth tokens. If sessionStorage is required, ensure strong CSP headers.',
    cweId: 'CWE-922',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },

  // ─── Template Injection ───────────────────────────────────────────────────────
  {
    id: 'NG-SEC-050',
    title: 'Potential Angular Template Injection',
    category: 'Injection',
    severity: 'high',
    pattern: /\[innerHTML\]\s*=\s*[^"'][^>]*\+/,
    description: 'Dynamic content bound to [innerHTML] with concatenation may allow template injection.',
    recommendation: 'Sanitize all dynamic HTML. Use DomSanitizer and avoid building HTML via string concatenation.',
    cweId: 'CWE-79',
    owaspCategory: 'A03:2021 – Injection',
  },

  // ─── Missing Auth Guards ──────────────────────────────────────────────────────
  {
    id: 'NG-SEC-060',
    title: 'Route Without canActivate Guard',
    category: 'Access Control',
    severity: 'medium',
    pattern: /\{\s*path\s*:\s*['"`][^'"` ]+['"`]\s*,\s*component\s*:/,
    description: 'Route defined without canActivate guard may be accessible without authentication.',
    recommendation: "Add canActivate: [AuthGuard] to protected routes. Implement server-side authorization as the primary defense.",
    cweId: 'CWE-862',
    owaspCategory: 'A01:2021 – Broken Access Control',
  },

  // ─── Insecure Cookie ──────────────────────────────────────────────────────────
  {
    id: 'NG-SEC-070',
    title: 'Cookie Set Without Secure or HttpOnly Flags',
    category: 'Sensitive Data Storage',
    severity: 'medium',
    pattern: /document\.cookie\s*=(?!.*[Ss]ecure)(?!.*[Hh]ttp[Oo]nly)/,
    description: 'Cookie set without Secure and HttpOnly flags is vulnerable to XSS and MITM attacks.',
    recommendation: 'Set both Secure and HttpOnly flags on all cookies containing sensitive data. Consider SameSite=Strict.',
    cweId: 'CWE-614',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },

  // ─── Prototype Pollution ──────────────────────────────────────────────────────
  {
    id: 'NG-SEC-080',
    title: 'Potential Prototype Pollution',
    category: 'Prototype Pollution',
    severity: 'high',
    pattern: /\[.*__proto__.*\]|Object\.assign\([^,]+,\s*req\./,
    description: 'Assigning to __proto__ or merging unvalidated objects can pollute the prototype chain.',
    recommendation: 'Validate and sanitize all user input before object merging. Use Object.create(null) for dictionaries.',
    cweId: 'CWE-1321',
    owaspCategory: 'A03:2021 – Injection',
  },

  // ─── Console Logging Sensitive Data ──────────────────────────────────────────
  {
    id: 'NG-SEC-090',
    title: 'Console Logging in Production Code',
    category: 'Information Disclosure',
    severity: 'low',
    pattern: /console\.(log|warn|error|debug|info)\s*\(/,
    description: 'console.log statements left in production code can leak sensitive information.',
    recommendation: 'Remove console.log from production builds. Use a logging service with appropriate log levels.',
    cweId: 'CWE-532',
    owaspCategory: 'A09:2021 – Security Logging and Monitoring Failures',
  },

  // ─── Complexity ───────────────────────────────────────────────────────────────
  {
    id: 'NG-COMP-001',
    title: 'Deeply Nested Code Block',
    category: 'Complexity',
    severity: 'low',
    pattern: /(\s{16,}|\t{4,})(if|for|switch|\.subscribe|\.pipe)\s*[\(\{]/,
    description: 'Code nested 4+ levels deep reduces readability and increases bug probability.',
    recommendation: 'Refactor using early returns, RxJS operators, or extract sub-components.',
  },
];

export const ANGULAR_EXTENSIONS = ['.ts', '.html', '.js'];

export function getAngularComplexityIssues(
  lines: string[],
  filePath: string
): { line: number; title: string; description: string; recommendation: string; severity: 'low' | 'medium' }[] {
  const issues: { line: number; title: string; description: string; recommendation: string; severity: 'low' | 'medium' }[] = [];

  if (lines.length > 400) {
    issues.push({
      line: 1,
      title: 'Large Component File',
      description: `File has ${lines.length} lines. Angular components/services over 400 lines become hard to maintain.`,
      recommendation: 'Split into smaller components or services. Apply Single Responsibility Principle.',
      severity: 'low',
    });
  }

  // Detect long subscription chains without takeUntil
  const subscriptions = lines.filter(l => /\.subscribe\s*\(/.test(l)).length;
  if (subscriptions > 5) {
    const firstSub = lines.findIndex(l => /\.subscribe\s*\(/.test(l));
    const hasTakeUntil = lines.some(l => /takeUntil|takeUntilDestroyed|unsubscribe/.test(l));
    if (!hasTakeUntil) {
      issues.push({
        line: firstSub + 1,
        title: 'Potential Memory Leaks – Unmanaged Subscriptions',
        description: `Found ${subscriptions} subscriptions without observable takeUntil or unsubscribe calls.`,
        recommendation: 'Use takeUntil with a destroy subject or the takeUntilDestroyed operator to prevent memory leaks.',
        severity: 'medium',
      });
    }
  }

  return issues;
}
