const https = require('https');
const http = require('http');
const { URL } = require('url');
const tls = require('tls');
const dns = require('dns').promises;

const SECURITY_HEADERS = [
  {
    name: 'Strict-Transport-Security',
    description: 'Enforces HTTPS connections to the server',
    severity: 'high',
    recommendation: 'Add the header: Strict-Transport-Security: max-age=31536000; includeSubDomains'
  },
  {
    name: 'Content-Security-Policy',
    description: 'Prevents XSS, clickjacking, and other code injection attacks',
    severity: 'high',
    recommendation: "Add a Content-Security-Policy header with appropriate directives (e.g., default-src 'self')"
  },
  {
    name: 'X-Frame-Options',
    description: 'Protects against clickjacking attacks',
    severity: 'medium',
    recommendation: 'Add the header: X-Frame-Options: DENY or SAMEORIGIN'
  },
  {
    name: 'X-Content-Type-Options',
    description: 'Prevents MIME-type sniffing',
    severity: 'medium',
    recommendation: 'Add the header: X-Content-Type-Options: nosniff'
  },
  {
    name: 'X-XSS-Protection',
    description: 'Enables browser XSS filtering',
    severity: 'low',
    recommendation: 'Add the header: X-XSS-Protection: 1; mode=block'
  },
  {
    name: 'Referrer-Policy',
    description: 'Controls how much referrer information is sent with requests',
    severity: 'low',
    recommendation: 'Add the header: Referrer-Policy: strict-origin-when-cross-origin'
  },
  {
    name: 'Permissions-Policy',
    description: 'Controls which browser features can be used',
    severity: 'low',
    recommendation: 'Add a Permissions-Policy header to restrict browser feature access'
  }
];

const INFO_DISCLOSURE_HEADERS = ['Server', 'X-Powered-By', 'X-AspNet-Version', 'X-AspNetMvc-Version'];

function fetchUrl(url, options = {}) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const protocol = parsedUrl.protocol === 'https:' ? https : http;
    const reqOptions = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'GET',
      timeout: 10000,
      headers: {
        'User-Agent': 'StrangerHelpNetwork-SecurityScanner/1.0'
      },
      rejectUnauthorized: false,
      ...options
    };

    const req = protocol.request(reqOptions, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: body.substring(0, 5000)
        });
      });
    });

    req.on('timeout', () => { req.destroy(); reject(new Error('Request timed out')); });
    req.on('error', reject);
    req.end();
  });
}

function checkSSL(hostname) {
  return new Promise((resolve) => {
    const socket = tls.connect(443, hostname, { rejectUnauthorized: false, servername: hostname, timeout: 8000 }, () => {
      const cert = socket.getPeerCertificate();
      const authorized = socket.authorized;
      socket.end();

      if (!cert || !cert.subject) {
        resolve({
          valid: false,
          severity: 'critical',
          message: 'No SSL certificate found',
          details: {}
        });
        return;
      }

      const now = new Date();
      const validFrom = new Date(cert.valid_from);
      const validTo = new Date(cert.valid_to);
      const isExpired = now > validTo;
      const isNotYetValid = now < validFrom;
      const daysUntilExpiry = Math.ceil((validTo - now) / (1000 * 60 * 60 * 24));

      resolve({
        valid: authorized && !isExpired && !isNotYetValid,
        issuer: cert.issuer ? cert.issuer.O : 'Unknown',
        subject: cert.subject ? cert.subject.CN : 'Unknown',
        validFrom: cert.valid_from,
        validTo: cert.valid_to,
        daysUntilExpiry,
        isExpired,
        isNotYetValid,
        protocol: socket.getProtocol(),
        severity: isExpired ? 'critical' : (daysUntilExpiry < 30 ? 'medium' : 'pass'),
        message: isExpired
          ? 'SSL certificate has expired'
          : isNotYetValid
            ? 'SSL certificate is not yet valid'
            : daysUntilExpiry < 30
              ? `SSL certificate expires in ${daysUntilExpiry} days`
              : 'SSL certificate is valid'
      });
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve({ valid: false, severity: 'critical', message: 'SSL connection timed out', details: {} });
    });
    socket.on('error', () => {
      resolve({ valid: false, severity: 'critical', message: 'SSL/TLS is not available on this server', details: {} });
    });
  });
}

function checkSecurityHeaders(headers) {
  const results = [];

  for (const headerDef of SECURITY_HEADERS) {
    const headerValue = headers[headerDef.name.toLowerCase()];
    if (headerValue) {
      results.push({
        header: headerDef.name,
        present: true,
        value: headerValue,
        severity: 'pass',
        description: headerDef.description,
        message: `${headerDef.name} is set`
      });
    } else {
      results.push({
        header: headerDef.name,
        present: false,
        severity: headerDef.severity,
        description: headerDef.description,
        message: `${headerDef.name} header is missing`,
        recommendation: headerDef.recommendation
      });
    }
  }

  return results;
}

function checkInfoDisclosure(headers) {
  const results = [];

  for (const headerName of INFO_DISCLOSURE_HEADERS) {
    const value = headers[headerName.toLowerCase()];
    if (value) {
      results.push({
        header: headerName,
        value,
        severity: 'medium',
        message: `${headerName} header exposes server information: "${value}"`,
        recommendation: `Remove or obfuscate the ${headerName} header to prevent information disclosure`
      });
    }
  }

  return results;
}

function checkCookies(headers) {
  const results = [];
  const setCookieHeaders = headers['set-cookie'];

  if (!setCookieHeaders) {
    return [{ severity: 'info', message: 'No cookies set on initial page load' }];
  }

  const cookies = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];

  for (const cookie of cookies) {
    const cookieName = cookie.split('=')[0].trim();
    const flags = cookie.toLowerCase();
    const issues = [];

    if (!flags.includes('secure')) {
      issues.push('Missing Secure flag');
    }
    if (!flags.includes('httponly')) {
      issues.push('Missing HttpOnly flag');
    }
    if (!flags.includes('samesite')) {
      issues.push('Missing SameSite attribute');
    }

    if (issues.length > 0) {
      results.push({
        cookie: cookieName,
        severity: 'medium',
        message: `Cookie "${cookieName}" has security issues: ${issues.join(', ')}`,
        recommendation: 'Set Secure, HttpOnly, and SameSite flags on all cookies'
      });
    } else {
      results.push({
        cookie: cookieName,
        severity: 'pass',
        message: `Cookie "${cookieName}" has proper security flags`
      });
    }
  }

  return results;
}

async function checkHttpsRedirect(hostname) {
  return new Promise((resolve) => {
    const req = http.request({
      hostname,
      port: 80,
      path: '/',
      method: 'GET',
      timeout: 8000,
      headers: { 'User-Agent': 'StrangerHelpNetwork-SecurityScanner/1.0' }
    }, (res) => {
      const redirectsToHttps =
        (res.statusCode >= 300 && res.statusCode < 400) &&
        res.headers.location &&
        res.headers.location.startsWith('https');

      resolve({
        redirects: redirectsToHttps,
        statusCode: res.statusCode,
        location: res.headers.location || null,
        severity: redirectsToHttps ? 'pass' : 'high',
        message: redirectsToHttps
          ? 'HTTP correctly redirects to HTTPS'
          : 'HTTP does not redirect to HTTPS'
      });

      req.destroy();
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ redirects: false, severity: 'info', message: 'HTTP port is not accessible (may be intentional)' });
    });
    req.on('error', () => {
      resolve({ redirects: false, severity: 'info', message: 'HTTP port is not accessible (may be intentional)' });
    });
    req.end();
  });
}

async function checkDNSSecurity(hostname) {
  const results = [];

  try {
    const txtRecords = await dns.resolveTxt(hostname).catch(() => []);
    const flatRecords = txtRecords.map(r => r.join(''));

    const hasSPF = flatRecords.some(r => r.startsWith('v=spf1'));
    results.push({
      check: 'SPF Record',
      present: hasSPF,
      severity: hasSPF ? 'pass' : 'medium',
      message: hasSPF ? 'SPF record is configured' : 'No SPF record found - vulnerable to email spoofing',
      recommendation: hasSPF ? null : 'Add an SPF TXT record to prevent email spoofing'
    });

    try {
      const dmarcRecords = await dns.resolveTxt(`_dmarc.${hostname}`).catch(() => []);
      const hasDMARC = dmarcRecords.some(r => r.join('').startsWith('v=DMARC1'));
      results.push({
        check: 'DMARC Record',
        present: hasDMARC,
        severity: hasDMARC ? 'pass' : 'medium',
        message: hasDMARC ? 'DMARC record is configured' : 'No DMARC record found - vulnerable to email spoofing',
        recommendation: hasDMARC ? null : 'Add a DMARC TXT record for email authentication'
      });
    } catch {
      results.push({
        check: 'DMARC Record',
        present: false,
        severity: 'medium',
        message: 'Could not check DMARC record'
      });
    }
  } catch {
    results.push({
      check: 'DNS TXT Records',
      severity: 'info',
      message: 'Could not resolve DNS TXT records'
    });
  }

  return results;
}

function analyzePageContent(body) {
  const results = [];

  const mixedContentPattern = /http:\/\/[^"'\s]+\.(js|css|jpg|png|gif|svg|ico|woff|woff2|ttf|eot)/gi;
  const mixedContent = body.match(mixedContentPattern);
  if (mixedContent && mixedContent.length > 0) {
    results.push({
      check: 'Mixed Content',
      severity: 'medium',
      message: `Found ${mixedContent.length} mixed content resource(s) loaded over HTTP`,
      recommendation: 'Update all resource URLs to use HTTPS'
    });
  }

  const formPattern = /<form[^>]*action\s*=\s*["']http:\/\//gi;
  if (formPattern.test(body)) {
    results.push({
      check: 'Insecure Form Action',
      severity: 'high',
      message: 'Form submits data over insecure HTTP connection',
      recommendation: 'Change form action URLs to use HTTPS'
    });
  }

  const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const emails = body.match(emailPattern);
  if (emails && emails.length > 0) {
    results.push({
      check: 'Email Exposure',
      severity: 'low',
      message: `Found ${emails.length} exposed email address(es) in page source`,
      recommendation: 'Use contact forms or obfuscate email addresses to prevent scraping'
    });
  }

  const commentPattern = /<!--[\s\S]*?-->/g;
  const comments = body.match(commentPattern);
  const sensitiveCommentKeywords = ['todo', 'fixme', 'hack', 'password', 'secret', 'api_key', 'token', 'debug', 'temp'];
  if (comments) {
    const sensitiveComments = comments.filter(c =>
      sensitiveCommentKeywords.some(kw => c.toLowerCase().includes(kw))
    );
    if (sensitiveComments.length > 0) {
      results.push({
        check: 'Sensitive Comments',
        severity: 'low',
        message: `Found ${sensitiveComments.length} HTML comment(s) with potentially sensitive keywords`,
        recommendation: 'Remove debug comments and sensitive information from production HTML'
      });
    }
  }

  return results;
}

function calculateScore(allFindings) {
  const flat = allFindings.flat();
  let score = 100;

  for (const finding of flat) {
    switch (finding.severity) {
      case 'critical': score -= 25; break;
      case 'high': score -= 15; break;
      case 'medium': score -= 8; break;
      case 'low': score -= 3; break;
      default: break;
    }
  }

  return Math.max(0, Math.min(100, score));
}

function getGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 65) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}

exports.scanWebsite = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ message: 'URL is required' });
    }

    let targetUrl;
    try {
      targetUrl = new URL(url.startsWith('http') ? url : `https://${url}`);
    } catch {
      return res.status(400).json({ message: 'Invalid URL format' });
    }

    const hostname = targetUrl.hostname;
    const scanStartTime = Date.now();

    const [sslResult, httpsRedirect, dnsResults] = await Promise.all([
      checkSSL(hostname),
      checkHttpsRedirect(hostname),
      checkDNSSecurity(hostname)
    ]);

    let response;
    try {
      response = await fetchUrl(targetUrl.href);
    } catch (err) {
      return res.status(400).json({
        message: `Could not reach the website: ${err.message}. Please check the URL and try again.`
      });
    }

    const headersResults = checkSecurityHeaders(response.headers);
    const infoDisclosure = checkInfoDisclosure(response.headers);
    const cookieResults = checkCookies(response.headers);
    const contentResults = analyzePageContent(response.body);

    const allFindings = [
      [sslResult],
      [httpsRedirect],
      headersResults,
      infoDisclosure,
      cookieResults,
      dnsResults,
      contentResults
    ];

    const score = calculateScore(allFindings);
    const grade = getGrade(score);
    const scanDuration = Date.now() - scanStartTime;

    const vulnerabilities = [
      ...headersResults.filter(r => r.severity !== 'pass'),
      ...infoDisclosure,
      ...cookieResults.filter(r => r.severity !== 'pass' && r.severity !== 'info'),
      ...contentResults,
      ...(sslResult.severity !== 'pass' ? [sslResult] : []),
      ...(httpsRedirect.severity !== 'pass' && httpsRedirect.severity !== 'info' ? [httpsRedirect] : []),
      ...dnsResults.filter(r => r.severity !== 'pass')
    ];

    const passedChecks = [
      ...headersResults.filter(r => r.severity === 'pass'),
      ...cookieResults.filter(r => r.severity === 'pass'),
      ...(sslResult.severity === 'pass' ? [sslResult] : []),
      ...(httpsRedirect.severity === 'pass' ? [httpsRedirect] : []),
      ...dnsResults.filter(r => r.severity === 'pass')
    ];

    const summary = {
      critical: vulnerabilities.filter(v => v.severity === 'critical').length,
      high: vulnerabilities.filter(v => v.severity === 'high').length,
      medium: vulnerabilities.filter(v => v.severity === 'medium').length,
      low: vulnerabilities.filter(v => v.severity === 'low').length,
      passed: passedChecks.length
    };

    res.json({
      url: targetUrl.href,
      hostname,
      scanDate: new Date().toISOString(),
      scanDuration: `${scanDuration}ms`,
      score,
      grade,
      summary,
      ssl: sslResult,
      httpsRedirect,
      securityHeaders: headersResults,
      serverInfo: infoDisclosure,
      cookies: cookieResults,
      dns: dnsResults,
      contentAnalysis: contentResults,
      vulnerabilities,
      passedChecks
    });
  } catch (error) {
    console.error('Scanner error:', error);
    res.status(500).json({ message: 'An error occurred during the scan. Please try again.' });
  }
};
