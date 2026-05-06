import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

class AuditBot {
  constructor() {
    this.results = [];
  }

  async auditWebsite(url, companyName) {
    console.log(`🔍 Auditiere: ${url}`);
    
    let chrome;
    let browser;
    
    try {
      // Launch Chrome for Lighthouse
      const chromePath = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH || '/snap/bin/chromium';
      chrome = await chromeLauncher.launch({
        chromeFlags: ['--headless', '--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
        chromePath
      });

      // Run Lighthouse
      const runnerResult = await lighthouse(url, {
        logLevel: 'error',
        output: 'json',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        port: chrome.port,
        emulatedFormFactor: 'mobile'
      });

      const lhr = runnerResult.lhr;
      
      // Calculate overall score
      const scores = {
        performance: Math.round(lhr.categories.performance.score * 100),
        accessibility: Math.round(lhr.categories.accessibility.score * 100),
        bestPractices: Math.round(lhr.categories['best-practices'].score * 100),
        seo: Math.round(lhr.categories.seo.score * 100)
      };
      
      const overallScore = Math.round(
        (scores.performance + scores.accessibility + scores.bestPractices + scores.seo) / 4
      );

      // Extract metrics
      const metrics = {
        lcp: lhr.audits['largest-contentful-paint'].numericValue / 1000,
        cls: lhr.audits['cumulative-layout-shift'].numericValue,
        tbt: lhr.audits['total-blocking-time'].numericValue,
        fcp: lhr.audits['first-contentful-paint'].numericValue / 1000,
        si: lhr.audits['speed-index'].numericValue / 1000
      };

      // Check specific issues
      const issues = [];
      
      if (!lhr.audits['is-on-https'].score) issues.push('Kein HTTPS');
      if (!lhr.audits['viewport'].score) issues.push('Kein Viewport Meta-Tag');
      if (lhr.audits['unused-javascript'].details?.items?.length > 5) issues.push('Zu viel ungenutztes JavaScript');
      if (lhr.audits['render-blocking-resources'].details?.items?.length > 3) issues.push('Zu viele render-blocking Ressourcen');
      if (!lhr.audits['meta-description'].score) issues.push('Keine Meta-Beschreibung');
      if (!lhr.audits['document-title'].score) issues.push('Kein Dokument-Titel');

      // Take screenshot with Puppeteer
      const screenshotPath = await this.takeScreenshot(url, companyName);

      const audit = {
        url,
        companyName,
        timestamp: new Date().toISOString(),
        lighthouse: scores,
        overallScore,
        metrics,
        issues,
        screenshotPath,
        hasHttps: lhr.audits['is-on-https'].score === 1,
        isMobileFriendly: lhr.audits['viewport'].score === 1,
        loadTime: metrics.lcp
      };

      await chrome.kill();
      
      console.log(`  📊 Score: ${overallScore}/100`);
      console.log(`  ⚠️  Issues: ${issues.length > 0 ? issues.join(', ') : 'Keine'}`);
      
      return audit;

    } catch (err) {
      if (chrome) await chrome.kill();
      console.error(`  ❌ Audit fehlgeschlagen: ${err.message}`);
      return {
        url,
        companyName,
        timestamp: new Date().toISOString(),
        error: err.message,
        overallScore: 0
      };
    }
  }

  async takeScreenshot(url, companyName) {
    let browser;
    try {
      browser = await puppeteer.launch({
        headless: 'new',
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || process.env.CHROME_PATH || '/snap/bin/chromium',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage']
      });
      
      const page = await browser.newPage();
      await page.setViewport({ width: 1920, height: 1080 });
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
      
      const safeName = companyName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const filename = `audit-${safeName}-${Date.now()}.png`;
      const filepath = path.join(__dirname, '..', 'clients', 'screenshots', filename);
      
      fs.mkdirSync(path.dirname(filepath), { recursive: true });
      await page.screenshot({ path: filepath, fullPage: true });
      
      await browser.close();
      return filepath;
    } catch (err) {
      if (browser) await browser.close();
      console.error(`Screenshot fehlgeschlagen: ${err.message}`);
      return null;
    }
  }

  async run(targets) {
    console.log('\n🔬 HERMES Audit Bot — Starte Website-Audits...\n');
    
    const results = [];
    
    for (const target of targets) {
      if (!target.website && !target.website_url) {
        console.log(`⏭️  Überspringe ${target.name} — keine Website`);
        continue;
      }
      
      const audit = await this.auditWebsite(
        target.website || target.website_url,
        target.name
      );
      
      results.push(audit);
    }
    
    // Save results
    const outputPath = path.join(__dirname, '..', 'clients', `audit-results-${Date.now()}.json`);
    fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
    
    console.log(`\n✅ ${results.length} Audits abgeschlossen`);
    console.log(`📁 Gespeichert in: ${outputPath}`);
    
    return results;
  }
}

// Run if called directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // Example: read from scout results
  const scoutDir = path.join(__dirname, '..', 'clients');
  const scoutFiles = fs.readdirSync(scoutDir).filter(f => f.startsWith('scout-results'));
  
  if (scoutFiles.length === 0) {
    console.log('Keine Scout-Ergebnisse gefunden. Führe zuerst scout.js aus.');
    process.exit(1);
  }
  
  const latestScout = scoutFiles.sort().reverse()[0];
  const targets = JSON.parse(fs.readFileSync(path.join(scoutDir, latestScout)));
  
  const audit = new AuditBot();
  audit.run(targets).catch(console.error);
}

export default AuditBot;
