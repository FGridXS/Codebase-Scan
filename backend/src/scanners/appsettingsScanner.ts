import { StaticRule } from '../models/types';

// Negative lookahead shared fragment: skip values that look like variable/token references
// e.g. ${VAR}, $(VAR), #{VAR}#, %VAR%, <placeholder>, empty string
const NOT_A_REF = '(?!\\s*")(?!\\s*\\$[{(])(?!\\s*#\\{)(?!\\s*%[A-Za-z_])(?!\\s*<[A-Za-z])';

export const APPSETTINGS_RULES: StaticRule[] = [
  // ─── Password Fields ──────────────────────────────────────────────────────────
  {
    id: 'APPCFG-001',
    title: 'Hardcoded Password in Configuration',
    category: 'Secrets',
    severity: 'critical',
    pattern: new RegExp(`"(Password|Passwd|Pwd)"\\s*:\\s*"${NOT_A_REF}[^"]{3,}"`, 'i'),
    description: 'A plaintext password is hardcoded in the configuration file.',
    recommendation:
      'Remove the password from appsettings.json. Use .NET User Secrets (dotnet user-secrets), environment variables, or Azure Key Vault via IConfiguration.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },

  // ─── Connection Strings with Embedded Credentials ─────────────────────────────
  {
    id: 'APPCFG-002',
    title: 'Hardcoded Credentials in Connection String',
    category: 'Secrets',
    severity: 'critical',
    pattern: /[Pp]assword=(?!\s*[$#{%<;])(?!\s*")[^;'"\\]{3,}/,
    description:
      'Database connection string in configuration contains a hardcoded password.',
    recommendation:
      'Use Integrated Security / Windows Authentication where possible, or store credentials in environment variables / Azure Key Vault. Reference them via IConfiguration.',
    cweId: 'CWE-798',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },

  // ─── API Keys ─────────────────────────────────────────────────────────────────
  {
    id: 'APPCFG-003',
    title: 'Hardcoded API Key in Configuration',
    category: 'Secrets',
    severity: 'critical',
    pattern: new RegExp(`"([Aa]pi[_-]?[Kk]ey|API_KEY|[Aa]ccessKey|[Ss]ubscription[Kk]ey)"\\s*:\\s*"${NOT_A_REF}[A-Za-z0-9\\-_\\.]{10,}"`),
    description: 'An API key or subscription key is hardcoded in the configuration file.',
    recommendation:
      'Store API keys in environment variables or a secrets manager. Reference via IConfiguration and never commit real keys to source control.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },

  // ─── JWT / Signing Secrets ────────────────────────────────────────────────────
  {
    id: 'APPCFG-004',
    title: 'Hardcoded JWT or Signing Secret',
    category: 'Secrets',
    severity: 'critical',
    pattern: new RegExp(`"([Ss]ecret[Kk]ey|[Jj]wt[_]?[Ss]ecret|[Ss]igning[Kk]ey|[Tt]oken[Ss]ecret|[Jj]wt[Kk]ey|[Hh]ash[Kk]ey|[Ii]ssuer[Ss]igning[Kk]ey)"\\s*:\\s*"${NOT_A_REF}[^"]{8,}"`),
    description:
      'JWT signing or secret key is hardcoded in configuration. A leaked key allows attackers to forge valid tokens.',
    recommendation:
      'Generate a strong random key and store it in Azure Key Vault, AWS Secrets Manager, or environment variables. Load it at runtime via IConfiguration.',
    cweId: 'CWE-321',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },

  // ─── OAuth Client Secrets ─────────────────────────────────────────────────────
  {
    id: 'APPCFG-005',
    title: 'Hardcoded OAuth Client Secret',
    category: 'Secrets',
    severity: 'critical',
    pattern: new RegExp(`"([Cc]lient[Ss]ecret|[Aa]pp[Ss]ecret|[Oo]auth[Ss]ecret|[Cc]onsumer[Ss]ecret)"\\s*:\\s*"${NOT_A_REF}[^"]{8,}"`),
    description:
      'OAuth/OpenID client secret is hardcoded in the configuration file.',
    recommendation:
      'Store client secrets in .NET User Secrets or a secrets manager. Never commit them to source control.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },

  // ─── Access / Auth Tokens ─────────────────────────────────────────────────────
  {
    id: 'APPCFG-006',
    title: 'Hardcoded Access or Auth Token',
    category: 'Secrets',
    severity: 'high',
    pattern: new RegExp(`"([Aa]ccess[Tt]oken|[Aa]uth[Tt]oken|[Bb]earer[Tt]oken|[Ss]ervice[Tt]oken|[Pp]at[Tt]oken|[Pp]ersonal[Aa]ccess[Tt]oken)"\\s*:\\s*"${NOT_A_REF}[A-Za-z0-9+/=_\\-\\.]{10,}"`),
    description: 'An access or authentication token is hardcoded in the configuration file.',
    recommendation:
      'Tokens should be injected at runtime from a secrets manager or CI/CD pipeline secret store. Remove from config files.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },

  // ─── Generic Secret / Private Key Fields ─────────────────────────────────────
  {
    id: 'APPCFG-007',
    title: 'Hardcoded Secret or Private Key Value',
    category: 'Secrets',
    severity: 'high',
    pattern: new RegExp(`"([Ss]ecret|[Pp]rivate[Kk]ey|[Ee]ncryption[Kk]ey|[Ee]ncrypt[Kk]ey|[Aa]uth[Kk]ey|[Ss]hared[Ss]ecret|[Mm]aster[Kk]ey)"\\s*:\\s*"${NOT_A_REF}[^"]{8,}"`),
    description: 'A secret or private key value is hardcoded in the configuration file.',
    recommendation:
      'Store secrets outside source control. Use .NET User Secrets locally, and Azure Key Vault / AWS Secrets Manager in production.',
    cweId: 'CWE-321',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },

  // ─── AWS Credentials ──────────────────────────────────────────────────────────
  {
    id: 'APPCFG-008',
    title: 'Hardcoded AWS Secret Access Key',
    category: 'Secrets',
    severity: 'critical',
    pattern: new RegExp(`"([Ss]ecret[Aa]ccess[Kk]ey|[Aa]ws[Ss]ecret[Kk]ey|[Aa][Ww][Ss]_SECRET_ACCESS_KEY)"\\s*:\\s*"${NOT_A_REF}[A-Za-z0-9+/]{20,}"`),
    description: 'AWS Secret Access Key is hardcoded in configuration.',
    recommendation:
      'Use IAM roles, instance profiles, or AWS Secrets Manager. Never store AWS credentials in config files.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },

  // ─── Azure Storage / SAS Keys ─────────────────────────────────────────────────
  {
    id: 'APPCFG-009',
    title: 'Hardcoded Azure Storage Key or SAS Token',
    category: 'Secrets',
    severity: 'critical',
    pattern: /AccountKey=[A-Za-z0-9+/]{20,}={0,2}|"(StorageKey|AzureStorageKey|SasToken|SharedAccessSignature)"\s*:\s*"[A-Za-z0-9+/=?&]{20,}"/,
    description: 'Azure Storage account key or SAS token is hardcoded in configuration.',
    recommendation:
      'Use Managed Identity to access Azure Storage. If keys must be used, store them in Azure Key Vault.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },

  // ─── Private Key PEM Blocks ───────────────────────────────────────────────────
  {
    id: 'APPCFG-010',
    title: 'Private Key Material in Configuration',
    category: 'Secrets',
    severity: 'critical',
    pattern: /-----BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----|"[^"]*BEGIN[^"]*PRIVATE KEY[^"]*"/i,
    description: 'PEM-encoded private key found in configuration file.',
    recommendation:
      'Private keys must never be stored in config files or source control. Store them in a hardware security module (HSM) or secrets manager and load at runtime.',
    cweId: 'CWE-321',
    owaspCategory: 'A02:2021 – Cryptographic Failures',
  },

  // ─── High-Entropy Base64 Secrets ─────────────────────────────────────────────
  {
    id: 'APPCFG-011',
    title: 'Potential High-Entropy Secret Value',
    category: 'Secrets',
    severity: 'high',
    pattern: /"([Ss]ecret|[Kk]ey|[Tt]oken|[Pp]assword|[Cc]redential)"\s*:\s*"[A-Za-z0-9+/=]{32,}"/,
    description:
      'A field with a sensitive name contains a long base64-like value that may be a hardcoded secret.',
    recommendation:
      'Verify this is not a real secret. If it is, rotate it immediately and move it to a secrets manager.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },

  // ─── SendGrid / SMTP / Third-party Service Keys ───────────────────────────────
  {
    id: 'APPCFG-012',
    title: 'Hardcoded Third-Party Service Key or Password',
    category: 'Secrets',
    severity: 'high',
    pattern: new RegExp(`"([Ss]end[Gg]rid[Kk]ey|[Ss]mtp[Pp]assword|[Ss]mtp[Kk]ey|[Ss]tripe[Ss]ecret|[Tt]wilio[Aa]uth[Tt]oken|[Ss]lack[Tt]oken|[Gg]oogle[Aa]pi[Kk]ey|[Ff]irebase[Kk]ey)"\\s*:\\s*"${NOT_A_REF}[^"]{8,}"`),
    description:
      'Third-party service key or password (SendGrid, Stripe, Twilio, etc.) is hardcoded in configuration.',
    recommendation:
      'Store service keys in a secrets manager or environment variables. Rotate any keys that have been committed.',
    cweId: 'CWE-798',
    owaspCategory: 'A07:2021 – Identification and Authentication Failures',
  },
];

export const APPSETTINGS_EXTENSIONS = ['.json'];

export function isAppSettingsFile(fileName: string): boolean {
  return /^appsettings(\.[^.]+)?\.json$/i.test(fileName);
}
