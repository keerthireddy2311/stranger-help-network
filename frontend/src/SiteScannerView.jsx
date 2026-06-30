import React, { useState } from 'react';
import { Shield, AlertTriangle, CheckCircle, XCircle, Globe, Lock, Server, Cookie, FileSearch, ArrowLeft, Loader, Search, ChevronDown, ChevronUp, Info, Mail, Code } from 'lucide-react';
import { scannerAPI } from './services/api';

const severityConfig = {
  critical: { color: 'red', bg: 'from-red-500/20 to-red-600/20', border: 'border-red-500/40', text: 'text-red-400', label: 'CRITICAL' },
  high: { color: 'orange', bg: 'from-orange-500/20 to-red-500/20', border: 'border-orange-500/40', text: 'text-orange-400', label: 'HIGH' },
  medium: { color: 'yellow', bg: 'from-yellow-500/20 to-orange-500/20', border: 'border-yellow-500/40', text: 'text-yellow-400', label: 'MEDIUM' },
  low: { color: 'blue', bg: 'from-blue-500/20 to-cyan-500/20', border: 'border-blue-500/40', text: 'text-blue-400', label: 'LOW' },
  pass: { color: 'green', bg: 'from-green-500/20 to-emerald-500/20', border: 'border-green-500/40', text: 'text-green-400', label: 'PASS' },
  info: { color: 'gray', bg: 'from-gray-500/20 to-gray-600/20', border: 'border-gray-500/40', text: 'text-gray-400', label: 'INFO' }
};

const SeverityBadge = ({ severity }) => {
  const config = severityConfig[severity] || severityConfig.info;
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${config.text} bg-gradient-to-r ${config.bg} border ${config.border}`}>
      {config.label}
    </span>
  );
};

const ScoreRing = ({ score, grade }) => {
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;
  const gradeColor = score >= 90 ? 'text-green-400' : score >= 80 ? 'text-blue-400' : score >= 65 ? 'text-yellow-400' : score >= 50 ? 'text-orange-400' : 'text-red-400';
  const strokeColor = score >= 90 ? '#4ade80' : score >= 80 ? '#60a5fa' : score >= 65 ? '#facc15' : score >= 50 ? '#fb923c' : '#f87171';

  return (
    <div className="relative w-36 h-36">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" stroke="rgba(255,255,255,0.1)" strokeWidth="8" fill="none" />
        <circle cx="60" cy="60" r="54" stroke={strokeColor} strokeWidth="8" fill="none"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" className="transition-all duration-1000 ease-out" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-4xl font-bold ${gradeColor}`}>{grade}</span>
        <span className="text-sm text-gray-400">{score}/100</span>
      </div>
    </div>
  );
};

const CollapsibleSection = ({ title, icon: Icon, iconColor, children, defaultOpen = false, count }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="backdrop-blur-xl bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
      <button onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-colors">
        <div className="flex items-center gap-3">
          <Icon className={`w-5 h-5 ${iconColor}`} />
          <span className="text-lg font-semibold text-white">{title}</span>
          {count !== undefined && (
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-white/10 text-gray-300">{count}</span>
          )}
        </div>
        {isOpen ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
      </button>
      {isOpen && <div className="px-5 pb-5 space-y-3">{children}</div>}
    </div>
  );
};

const FindingCard = ({ finding }) => {
  const config = severityConfig[finding.severity] || severityConfig.info;
  return (
    <div className={`p-4 rounded-xl bg-gradient-to-r ${config.bg} border ${config.border}`}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <p className="text-sm font-medium text-white">{finding.message}</p>
        <SeverityBadge severity={finding.severity} />
      </div>
      {finding.recommendation && (
        <p className="text-xs text-gray-300 mt-2 flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-gray-400" />
          {finding.recommendation}
        </p>
      )}
      {finding.value && (
        <p className="text-xs text-gray-400 mt-1 font-mono break-all">Value: {finding.value}</p>
      )}
    </div>
  );
};

const SiteScannerView = ({ onBack }) => {
  const [url, setUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const handleScan = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setScanning(true);
    setError('');
    setResults(null);
    try {
      const response = await scannerAPI.scan(url.trim());
      setResults(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to scan the website. Please check the URL and try again.');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      </div>

      <header className="relative backdrop-blur-xl bg-white/5 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <button onClick={onBack}
            className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors backdrop-blur-sm bg-white/5 px-4 py-2 rounded-xl border border-white/10 hover:border-white/20">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </button>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent flex items-center gap-2">
            <Shield className="w-7 h-7 text-cyan-400" />
            Site Security Scanner
          </h2>
          <div className="w-24" />
        </div>
      </header>

      <div className="relative max-w-5xl mx-auto px-6 py-8">
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl border border-white/20 p-8 mb-8">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-white mb-2">Scan a Website for Vulnerabilities</h3>
            <p className="text-gray-400">Enter an entrepreneur's website URL to analyze its security posture</p>
          </div>
          <form onSubmit={handleScan} className="flex gap-3">
            <div className="relative flex-1">
              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="text" value={url} onChange={(e) => setUrl(e.target.value)}
                placeholder="e.g. example.com or https://example.com"
                className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white placeholder-gray-400"
                disabled={scanning} />
            </div>
            <button type="submit" disabled={scanning || !url.trim()}
              className="px-8 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 font-semibold disabled:opacity-50 flex items-center gap-2">
              {scanning ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Scan
                </>
              )}
            </button>
          </form>
        </div>

        {scanning && (
          <div className="text-center py-16">
            <div className="relative inline-block">
              <Shield className="w-20 h-20 text-cyan-400 animate-pulse" />
              <div className="absolute inset-0 bg-cyan-500 rounded-full blur-2xl opacity-30 animate-pulse"></div>
            </div>
            <p className="text-xl text-white mt-6 font-semibold">Scanning {url}...</p>
            <p className="text-gray-400 mt-2">Checking SSL, security headers, cookies, DNS, and more</p>
            <div className="mt-6 flex justify-center gap-2">
              {['SSL/TLS', 'Headers', 'Cookies', 'DNS', 'Content'].map((step, i) => (
                <span key={step} className="px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 text-gray-300 border border-white/10 animate-pulse"
                  style={{ animationDelay: `${i * 200}ms` }}>
                  {step}
                </span>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="backdrop-blur-xl bg-red-500/10 rounded-3xl border border-red-500/30 p-8 text-center">
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <p className="text-xl text-white font-semibold mb-2">Scan Failed</p>
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {results && (
          <div className="space-y-6">
            <div className="backdrop-blur-xl bg-white/10 rounded-3xl border border-white/20 p-8">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <ScoreRing score={results.score} grade={results.grade} />
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-2xl font-bold text-white mb-1">Security Report</h3>
                  <p className="text-gray-400 mb-4 text-sm break-all">{results.url} - Scanned in {results.scanDuration}</p>
                  <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                    {results.summary.critical > 0 && (
                      <span className="px-3 py-1.5 rounded-full text-sm font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                        {results.summary.critical} Critical
                      </span>
                    )}
                    {results.summary.high > 0 && (
                      <span className="px-3 py-1.5 rounded-full text-sm font-bold bg-orange-500/20 text-orange-400 border border-orange-500/30">
                        {results.summary.high} High
                      </span>
                    )}
                    {results.summary.medium > 0 && (
                      <span className="px-3 py-1.5 rounded-full text-sm font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                        {results.summary.medium} Medium
                      </span>
                    )}
                    {results.summary.low > 0 && (
                      <span className="px-3 py-1.5 rounded-full text-sm font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                        {results.summary.low} Low
                      </span>
                    )}
                    <span className="px-3 py-1.5 rounded-full text-sm font-bold bg-green-500/20 text-green-400 border border-green-500/30">
                      {results.summary.passed} Passed
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {results.vulnerabilities.length > 0 && (
              <CollapsibleSection title="Vulnerabilities Found" icon={AlertTriangle} iconColor="text-red-400"
                defaultOpen={true} count={results.vulnerabilities.length}>
                {results.vulnerabilities.map((vuln, i) => (
                  <FindingCard key={i} finding={vuln} />
                ))}
              </CollapsibleSection>
            )}

            <CollapsibleSection title="SSL / TLS Certificate" icon={Lock}
              iconColor={results.ssl.severity === 'pass' ? 'text-green-400' : 'text-red-400'} defaultOpen={false}>
              <FindingCard finding={results.ssl} />
              {results.ssl.valid && (
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-xs text-gray-400">Issuer</p>
                    <p className="text-sm text-white font-medium">{results.ssl.issuer}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-xs text-gray-400">Protocol</p>
                    <p className="text-sm text-white font-medium">{results.ssl.protocol}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-xs text-gray-400">Valid Until</p>
                    <p className="text-sm text-white font-medium">{results.ssl.validTo}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-xs text-gray-400">Days Until Expiry</p>
                    <p className="text-sm text-white font-medium">{results.ssl.daysUntilExpiry}</p>
                  </div>
                </div>
              )}
            </CollapsibleSection>

            <CollapsibleSection title="HTTPS Redirect" icon={Globe}
              iconColor={results.httpsRedirect.severity === 'pass' ? 'text-green-400' : 'text-orange-400'} defaultOpen={false}>
              <FindingCard finding={results.httpsRedirect} />
            </CollapsibleSection>

            <CollapsibleSection title="Security Headers" icon={FileSearch} iconColor="text-purple-400"
              defaultOpen={false} count={results.securityHeaders.length}>
              {results.securityHeaders.map((header, i) => (
                <FindingCard key={i} finding={header} />
              ))}
            </CollapsibleSection>

            {results.serverInfo.length > 0 && (
              <CollapsibleSection title="Server Information Disclosure" icon={Server} iconColor="text-yellow-400"
                count={results.serverInfo.length}>
                {results.serverInfo.map((info, i) => (
                  <FindingCard key={i} finding={info} />
                ))}
              </CollapsibleSection>
            )}

            <CollapsibleSection title="Cookie Security" icon={Cookie} iconColor="text-orange-400"
              count={results.cookies.length}>
              {results.cookies.map((cookie, i) => (
                <FindingCard key={i} finding={cookie} />
              ))}
            </CollapsibleSection>

            <CollapsibleSection title="DNS Security" icon={Mail} iconColor="text-blue-400"
              count={results.dns.length}>
              {results.dns.map((dns, i) => (
                <FindingCard key={i} finding={dns} />
              ))}
            </CollapsibleSection>

            {results.contentAnalysis.length > 0 && (
              <CollapsibleSection title="Content Analysis" icon={Code} iconColor="text-cyan-400"
                count={results.contentAnalysis.length}>
                {results.contentAnalysis.map((item, i) => (
                  <FindingCard key={i} finding={item} />
                ))}
              </CollapsibleSection>
            )}

            {results.passedChecks.length > 0 && (
              <CollapsibleSection title="Passed Checks" icon={CheckCircle} iconColor="text-green-400"
                count={results.passedChecks.length}>
                {results.passedChecks.map((check, i) => (
                  <FindingCard key={i} finding={check} />
                ))}
              </CollapsibleSection>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SiteScannerView;
