import { StaticRule } from '../models/types';

export const CSHARP_RULES: StaticRule[] = [
  // ─── SQL Injection ───────────────────────────────────────────────────────────
  {
    id: 'CS-SEC-001',
    title: 'SQL Injection via String Concatenation',
    category: 'Injection',
    severity: 'critical',
    pattern: /(".*?SELECT|".*?INSERT|".*?UPDATE|".*?DELETE|".*?EXEC).*?\+/i,
    description: 'SQL query built with string concatenation allows SQL injection attacks.',
    recommendation: 'Use parameterized queries or an ORM (Entity Framework). Replace string concatenation with SqlParameter or LINQ.',
    cweId: 'CWE-89',
    owaspCategory: 'A03:2021 – Injection',
  },
  {
    id: 'CS-SEC-002',
    title: 'SQL Injection via String.Format',
    category: 'Injection',
    severity: 'critical',
    pattern: /string\.Format\s*\(.*?(SELECT|INSERT|UPDATE|DELETE|EXEC)/i,
    description: 'SQL query built with String.Format allows SQL injection when user input is passed.',
    recommendation: 'Use parameterized queries. Replace String.Format SQL with SqlCommand and SqlParameter.',
    cweId: 'CWE-89',
    owaspCategory: 'A03:2021 – Injection',
  },
  {
    id: 'CS-SEC-003',
    title: 'Potential SQL Injection via Interpolation',
    category: 'Injection',
    severity: 'high',
    pattern: /\$".*?(SELECT|INSERT|UPDATE|DELETE|EXEC)/i,
    description: 'Interpolated string used in SQL context may allow injection if variables contain user input.',
    recommendation: 'Use parameterized queries or Entity Framework FromSqlRaw with explicit parameters.',
    cweId: 'CWE-89',
    owaspCategory: 'A03:2021 – Injection',
  },

  // ─── Hardcoded Secrets ────────────────────────────────────────────────────────
  {
    id: 'CS-SEC-010',
    title: 'Hardcoded Password',
    category: 'Secrets',
    severity: 'critical',
    pattern: /(password|passwd|pwd)\s*=\s*["'][^"']{3,}/i,
    description: 'Hardcoded password detected. Credentials in source code can be extracted by anyone with repo access.',
    recommendation: 'Store credentials in environment variables, Azure Key Vault, or .NET User Secrets. Use IConfiguration.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },
  {
    id: 'CS-SEC-011',
    title: 'Hardcoded API Key or Secret',
    category: 'Secrets',
    severity: 'critical',
    pattern: /(api[_-]?key|secret[_-]?key|access[_-]?token|auth[_-]?token)\s*=\s*["'][A-Za-z0-9+/=_\-]{10,}/i,
    description: 'API key or secret token hardcoded in source.',
    recommendation: 'Use environment variables or a secrets manager. Never commit secrets to version control.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },
  {
    id: 'CS-SEC-012',
    title: 'Hardcoded Connection String with Credentials',
    category: 'Secrets',
    severity: 'high',
    pattern: /ConnectionString\s*=\s*["'].*?(Password|Pwd)=[^;'"]{3,}/i,
    description: 'Database connection string containing credentials hardcoded in code.',
    recommendation: 'Move connection strings to appsettings.json or environment variables and use .NET secrets management.',
    cweId: 'CWE-798',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },
  {
    id: 'CS-SEC-013',
    title: 'Hardcoded JWT Signing Key in Code',
    category: 'Secrets',
    severity: 'critical',
    pattern: /(signingKey|secretKey|jwtSecret|issuerSigningKey|tokenSecret)\s*=\s*["'][^"']{8,}/i,
    description: 'JWT signing or secret key is hardcoded directly in source code.',
    recommendation: 'Load JWT keys from IConfiguration backed by Azure Key Vault or environment variables. Never hardcode signing secrets.',
    cweId: 'CWE-321',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },
  {
    id: 'CS-SEC-014',
    title: 'Hardcoded Azure Storage AccountKey',
    category: 'Secrets',
    severity: 'critical',
    pattern: /AccountKey=[A-Za-z0-9+/]{20,}={0,2}/,
    description: 'Azure Storage account key is hardcoded in source code.',
    recommendation: 'Use Managed Identity to access Azure Storage. If a key must be used, store it in Azure Key Vault.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },
  {
    id: 'CS-SEC-015',
    title: 'Hardcoded OAuth / App Client Secret in Code',
    category: 'Secrets',
    severity: 'critical',
    pattern: /(clientSecret|appSecret|oauthSecret|consumerSecret)\s*=\s*["'][^"']{8,}/i,
    description: 'OAuth client secret or app secret hardcoded in source code.',
    recommendation: 'Store OAuth secrets in .NET User Secrets (dev) or Azure Key Vault (production). Load via IConfiguration.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },

  // ─── Command Injection ────────────────────────────────────────────────────────
  {
    id: 'CS-SEC-020',
    title: 'Command Injection via Process.Start',
    category: 'Injection',
    severity: 'critical',
    pattern: /Process\.Start\s*\([^)]*(\+|string\.Format|\$"|String\.Format)/,
    description: 'Process.Start called with dynamic arguments can allow OS command injection.',
    recommendation: 'Validate and sanitize all inputs before using in process arguments. Avoid shell execution with user-controlled data.',
    cweId: 'CWE-78',
    owaspCategory: 'A03:2021 – Injection',
  },

  // ─── Path Traversal ───────────────────────────────────────────────────────────
  {
    id: 'CS-SEC-030',
    title: 'Path Traversal Risk',
    category: 'Path Traversal',
    severity: 'high',
    pattern: /(File\.(Read|Write|Open|Delete)|Directory\.(Get|Create|Delete)).*?\+/,
    description: 'File system operation with concatenated path may allow path traversal (../../) attacks.',
    recommendation: 'Use Path.GetFullPath and validate the result starts within the expected base directory. Use Path.Combine safely.',
    cweId: 'CWE-22',
    owaspCategory: 'A01:2021 – Broken Access Control',
  },

  // ─── Insecure Deserialization ─────────────────────────────────────────────────
  {
    id: 'CS-SEC-040',
    title: 'Insecure Deserialization – BinaryFormatter',
    category: 'Deserialization',
    severity: 'critical',
    pattern: /BinaryFormatter/,
    description: 'BinaryFormatter is vulnerable to deserialization attacks and is deprecated in .NET 5+.',
    recommendation: 'Replace with System.Text.Json, Newtonsoft.Json, or protobuf. BinaryFormatter is disabled by default in .NET 5+.',
    cweId: 'CWE-502',
    owaspCategory: 'A08:2021 – Software and Data Integrity Failures',
  },
  {
    id: 'CS-SEC-041',
    title: 'Insecure Deserialization – TypeNameHandling',
    category: 'Deserialization',
    severity: 'high',
    pattern: /TypeNameHandling\s*=\s*(TypeNameHandling\.)?(All|Objects|Auto|Arrays)/,
    description: "Newtonsoft.Json's TypeNameHandling allows attackers to inject arbitrary types during deserialization.",
    recommendation: 'Avoid TypeNameHandling.All/Objects/Auto. If required, use a custom SerializationBinder to whitelist allowed types.',
    cweId: 'CWE-502',
    owaspCategory: 'A08:2021 – Software and Data Integrity Failures',
  },

  // ─── Weak Cryptography ────────────────────────────────────────────────────────
  {
    id: 'CS-SEC-050',
    title: 'Weak Hash Algorithm – MD5',
    category: 'Cryptography',
    severity: 'high',
    pattern: /MD5\.(Create|ComputeHash|HashData)|new MD5CryptoServiceProvider/,
    description: 'MD5 is cryptographically broken and should not be used for security purposes.',
    recommendation: 'Use SHA-256 or SHA-512 via SHA256.Create(). For passwords use BCrypt, PBKDF2, or Argon2.',
    cweId: 'CWE-327',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },
  {
    id: 'CS-SEC-051',
    title: 'Weak Hash Algorithm – SHA1',
    category: 'Cryptography',
    severity: 'high',
    pattern: /SHA1\.(Create|ComputeHash|HashData)|new SHA1CryptoServiceProvider/,
    description: 'SHA1 is considered weak and collision-prone for security-sensitive use cases.',
    recommendation: 'Use SHA-256 or stronger. Use SHA256.Create() or SHA512.Create().',
    cweId: 'CWE-327',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },
  {
    id: 'CS-SEC-052',
    title: 'Weak Encryption – DES/3DES',
    category: 'Cryptography',
    severity: 'high',
    pattern: /(DESCryptoServiceProvider|TripleDESCryptoServiceProvider|new DES|new TripleDES)/,
    description: 'DES and 3DES are outdated encryption algorithms vulnerable to modern attacks.',
    recommendation: 'Use AES-256 with GCM mode (AesGcm class) or AesCryptoServiceProvider with CBC + HMAC.',
    cweId: 'CWE-327',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },
  {
    id: 'CS-SEC-053',
    title: 'Hardcoded Encryption Key or IV',
    category: 'Cryptography',
    severity: 'high',
    pattern: /(\.Key|\.IV)\s*=\s*new byte\[\]|Encoding\.(ASCII|UTF8)\.GetBytes\(["'][^"']{8,}/,
    description: 'Hardcoded encryption key or IV weakens encryption significantly.',
    recommendation: 'Generate keys using RandomNumberGenerator.GetBytes(). Store keys in a secrets manager.',
    cweId: 'CWE-321',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },

  // ─── Missing Authorization ────────────────────────────────────────────────────
  {
    id: 'CS-SEC-060',
    title: 'Controller Missing Authorization',
    category: 'Access Control',
    severity: 'high',
    // SEC-010: replaced ReDoS-prone lookahead /[\s\S]{0,200}/ with a file-level
    // check: flag files that contain [ApiController] but NOT [Authorize].
    pattern: /\[ApiController\]/,
    fileLevel: true,
    absentPattern: /\[Authorize/,
    description: 'API controller is missing [Authorize] attribute, leaving endpoints publicly accessible.',
    recommendation: 'Add [Authorize] at controller or action level. Use policy-based authorization for fine-grained control.',
    cweId: 'CWE-862',
    owaspCategory: 'A01:2021 – Broken Access Control',
  },

  // ─── Exception Handling ───────────────────────────────────────────────────────
  {
    id: 'CS-SEC-070',
    title: 'Sensitive Exception Details Exposed',
    category: 'Information Disclosure',
    severity: 'medium',
    pattern: /return\s+(Ok|BadRequest|Content|Json)\s*\(\s*ex\.(Message|ToString|StackTrace)/,
    description: 'Exception details returned in HTTP responses leak internal implementation details.',
    recommendation: 'Log exceptions server-side. Return generic error messages to clients. Use ProblemDetails in ASP.NET Core.',
    cweId: 'CWE-209',
    owaspCategory: 'A05:2021 – Security Misconfiguration',
  },

  // ─── LDAP Injection ──────────────────────────────────────────────────────────
  {
    id: 'CS-SEC-080',
    title: 'LDAP Injection Risk',
    category: 'Injection',
    severity: 'high',
    pattern: /DirectorySearcher.*?\+|new DirectoryEntry.*?\+/,
    description: 'LDAP query built with string concatenation may allow LDAP injection.',
    recommendation: 'Sanitize LDAP inputs. Escape special characters using Encoder.LdapFilterEncode().',
    cweId: 'CWE-90',
    owaspCategory: 'A03:2021 – Injection',
  },

  // ─── XXE ─────────────────────────────────────────────────────────────────────
  {
    id: 'CS-SEC-090',
    title: 'XML External Entity (XXE) Risk',
    category: 'XXE',
    severity: 'high',
    pattern: /XmlReaderSettings\s*\{[^}]*DtdProcessing\s*=\s*DtdProcessing\.(Parse|Prohibit)/,
    description: 'XmlReader with DTD processing enabled may be vulnerable to XXE attacks.',
    recommendation: "Disable DTD processing: set DtdProcessing = DtdProcessing.Ignore and ProhibitDtd = true. Use XmlReader.Create with secure settings.",
    cweId: 'CWE-611',
    owaspCategory: 'A05:2021 – Security Misconfiguration',
  },

  // ─── Open Redirect ────────────────────────────────────────────────────────────
  {
    id: 'CS-SEC-100',
    title: 'Open Redirect Vulnerability',
    category: 'Open Redirect',
    severity: 'medium',
    pattern: /Redirect\s*\(\s*(Request\.(Query|Form|Params|Headers)|[a-zA-Z]+Url)/,
    description: 'Redirect using user-controlled URL can be exploited for phishing.',
    recommendation: 'Validate redirect URLs against an allowlist. Use Url.IsLocalUrl() before redirecting.',
    cweId: 'CWE-601',
    owaspCategory: 'A01:2021 – Broken Access Control',
  },

  // ─── Sensitive Logging ────────────────────────────────────────────────────────
  {
    id: 'CS-SEC-110',
    title: 'Sensitive Data Potentially Logged',
    category: 'Information Disclosure',
    severity: 'medium',
    pattern: /\.(LogInformation|LogDebug|LogWarning|LogError)\s*\(.*?(password|token|secret|key|credential)/i,
    description: 'Potential sensitive data being written to logs.',
    recommendation: 'Never log passwords, tokens, or secrets. Mask or omit sensitive fields before logging.',
    cweId: 'CWE-532',
    owaspCategory: 'A09:2021 – Security Logging and Monitoring Failures',
  },

  // ─── Request Validation Disabled ─────────────────────────────────────────────
  {
    id: 'CS-SEC-120',
    title: 'Request Validation Disabled',
    category: 'Input Validation',
    severity: 'medium',
    pattern: /\[ValidateInput\s*\(\s*false\s*\)\]/,
    description: 'ValidateInput(false) disables ASP.NET request validation, allowing XSS payloads.',
    recommendation: 'Remove [ValidateInput(false)] or implement explicit output encoding and input sanitization.',
    cweId: 'CWE-116',
    owaspCategory: 'A03:2021 – Injection',
  },

  // ─── Insecure Random ─────────────────────────────────────────────────────────
  {
    id: 'CS-SEC-130',
    title: 'Insecure Random Number Generator',
    category: 'Cryptography',
    severity: 'medium',
    pattern: /new Random\(\)|Random\.Shared\.(Next|NextBytes)|Math\.Random/,
    description: 'System.Random is not cryptographically secure and should not be used for security tokens.',
    recommendation: 'Use RandomNumberGenerator.GetBytes() or RandomNumberGenerator.GetInt32() for security-sensitive randomness.',
    cweId: 'CWE-338',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },

  // ─── Complexity Rules ─────────────────────────────────────────────────────────
  {
    id: 'CS-COMP-001',
    title: 'Deeply Nested Code Block',
    category: 'Complexity',
    severity: 'low',
    pattern: /(\s{16,}|\t{4,})(if|for|foreach|while|switch)\s*[\(\{]/,
    description: 'Code nested 4+ levels deep reduces readability and increases bug probability.',
    recommendation: 'Refactor using early returns, guard clauses, or extract methods to reduce nesting.',
    cweId: undefined,
    owaspCategory: undefined,
  },
];

export const CSHARP_EXTENSIONS = ['.cs'];

export function getFileComplexityIssues(
  lines: string[],
  _filePath: string
): { line: number; title: string; description: string; recommendation: string; severity: 'low' | 'medium' } [] {
  const issues: { line: number; title: string; description: string; recommendation: string; severity: 'low' | 'medium' }[] = [];

  if (lines.length > 500) {
    issues.push({
      line: 1,
      title: 'Large File',
      description: `File has ${lines.length} lines, exceeding the recommended 500-line limit.`,
      recommendation: 'Split into multiple focused classes following Single Responsibility Principle.',
      severity: 'low',
    });
  }

  let methodStart = -1;
  let methodLineCount = 0;
  let braceDepth = 0;
  let inMethod = false;
  let methodName = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Detect method start
    const methodMatch = line.match(/\s+(public|private|protected|internal|static)\s+[\w<>\[\]]+\s+(\w+)\s*\([^)]*\)\s*(\{|$)/);
    if (methodMatch && !inMethod) {
      inMethod = true;
      methodStart = i + 1;
      methodName = methodMatch[2];
      methodLineCount = 0;
      braceDepth = 0;
    }

    if (inMethod) {
      methodLineCount++;
      braceDepth += (line.match(/\{/g) || []).length;
      braceDepth -= (line.match(/\}/g) || []).length;

      if (braceDepth <= 0 && methodLineCount > 5) {
        inMethod = false;
        if (methodLineCount > 60) {
          issues.push({
            line: methodStart,
            title: `Long Method: ${methodName}`,
            description: `Method '${methodName}' has ${methodLineCount} lines. Methods over 60 lines are difficult to test and maintain.`,
            recommendation: 'Extract sub-tasks into private helper methods. Aim for methods under 30 lines.',
            severity: 'medium',
          });
        }
      }
    }
  }

  return issues;
}
