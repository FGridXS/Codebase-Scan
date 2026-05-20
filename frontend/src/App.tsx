import { ScanConfigPanel } from './components/ScanConfig';
import { ScanProgressPanel } from './components/ScanProgress';
import { ScanResults } from './components/ScanResults';
import { useScan } from './hooks/useScan';

export default function App() {
  const { scanState, progress, result, error, runScan, resetScan } = useScan();

  const showConfig = scanState === 'idle';
  const showProgress = scanState === 'starting' || scanState === 'running';
  const showResults = scanState === 'complete' && result !== null;
  const showError = scanState === 'error';

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-sm font-bold">
              🔒
            </div>
            <div>
              <h1 className="font-bold text-white leading-none">CodeScan</h1>
              <p className="text-xs text-gray-500 leading-none mt-0.5">Security Scanner</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
            <span>LM Studio · Powered by AI</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        {showConfig && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-white mb-3">
                Security Code Scanner
              </h2>
              <p className="text-gray-400 text-base leading-relaxed max-w-lg mx-auto">
                Analyze your .NET C# or Angular codebase for security vulnerabilities,
                insecure patterns, and code complexity issues using static analysis
                and local AI via LM Studio.
              </p>
            </div>

            <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8">
              <ScanConfigPanel onStart={runScan} isScanning={false} />
            </div>

            {/* Feature Highlights */}
            <div className="grid grid-cols-3 gap-4 mt-8">
              {[
                { icon: '⚡', title: 'Static Analysis', desc: '30+ security rules covering OWASP Top 10' },
                { icon: '🤖', title: 'AI Analysis', desc: 'Deep scan with local Qwen3.5 model via LM Studio' },
                { icon: '📊', title: 'Full Report', desc: 'Severity-ranked issues with actionable fixes' },
              ].map((f) => (
                <div key={f.title} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
                  <div className="text-2xl mb-2">{f.icon}</div>
                  <div className="text-sm font-semibold text-white mb-1">{f.title}</div>
                  <div className="text-xs text-gray-500 leading-relaxed">{f.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {showProgress && (
          <div className="max-w-lg mx-auto">
            <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8">
              <h2 className="text-xl font-bold text-white mb-6">Scanning in progress</h2>
              <ScanProgressPanel progress={progress} scanState={scanState} />
            </div>
          </div>
        )}

        {showError && (
          <div className="max-w-lg mx-auto">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-8 text-center">
              <div className="text-4xl mb-4">⚠️</div>
              <h2 className="text-xl font-bold text-white mb-2">Scan Failed</h2>
              <p className="text-sm text-red-300 mb-6 leading-relaxed">{error}</p>
              <button
                onClick={resetScan}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {showResults && (
          <ScanResults result={result!} onNewScan={resetScan} />
        )}
      </main>

      <footer className="border-t border-gray-800 mt-20">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-gray-600">
          <span>CodeScan · Local Security Scanner</span>
          <span>Powered by LM Studio + Qwen3.5</span>
        </div>
      </footer>
    </div>
  );
}
