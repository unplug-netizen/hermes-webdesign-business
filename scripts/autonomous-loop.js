import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Autonomous Loop — the main operating loop for HERMES
class AutonomousLoop {
  constructor() {
    this.isRunning = false;
    this.iteration = 0;
    this.config = this.loadConfig();
  }

  loadConfig() {
    const configPath = path.join(__dirname, '..', 'shared-config', 'config.yaml');
    if (fs.existsSync(configPath)) {
      // Simple YAML parser for our config
      const content = fs.readFileSync(configPath, 'utf8');
      const config = {};
      let currentSection = null;
      
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (trimmed.endsWith(':') && !trimmed.includes('-')) {
          currentSection = trimmed.slice(0, -1);
          config[currentSection] = {};
        } else if (currentSection && trimmed.includes(':')) {
          const [key, value] = trimmed.split(':').map(s => s.trim());
          config[currentSection][key] = value;
        }
      }
      
      return config;
    }
    
    return {
      LOOP: { sleep_minutes: '360' },
      SCOUTING: { max_results_per_run: '10', top_candidates: '3' }
    };
  }

  async step1_scout() {
    console.log('\n🔍 SCHITT 1: SCOUT — Suche nach Zielunternehmen...');
    
    const { default: ScoutBot } = await import('./scout.js');
    const scout = new ScoutBot();
    
    const limit = parseInt(this.config.SCOUTING?.max_results_per_run || '10');
    const results = await scout.run(limit);
    
    console.log(`✅ ${results.length} Unternehmen gefunden`);
    return results;
  }

  async step2_audit(targets) {
    console.log('\n🔬 SCHITT 2: AUDIT — Bewerte Web-Präsenz...');
    
    const { default: AuditBot } = await import('./audit.js');
    const audit = new AuditBot();
    
    const results = await audit.run(targets);
    
    // Filter for companies with websites that scored poorly
    const audited = results.filter(r => !r.error && r.overallScore < 70);
    
    console.log(`✅ ${audited.length} Unternehmen mit Verbesserungspotenzial`);
    return audited;
  }

  async step3_filter(audits) {
    console.log('\n🎯 SCHITT 3: FILTER — Wähle Top-Kandidaten...');
    
    // Sort by: lowest score first (highest improvement potential)
    // But weight by having a website (companies without website are also good targets)
    const scored = audits.map(audit => {
      const target = {
        ...audit,
        priorityScore: 100 - (audit.overallScore || 0)
      };
      return target;
    });
    
    scored.sort((a, b) => b.priorityScore - a.priorityScore);
    
    const topN = parseInt(this.config.SCOUTING?.top_candidates || '3');
    const top = scored.slice(0, topN);
    
    console.log(`✅ Top ${top.length} Kandidaten ausgewählt:`);
    top.forEach((t, i) => {
      console.log(`   ${i + 1}. ${t.companyName} (Score: ${t.overallScore}/100)`);
    });
    
    return top;
  }

  async step4_dna(target) {
    console.log(`\n🎨 SCHITT 4: DNA — Generiere Design-DNA für ${target.companyName}...`);
    
    const { default: DNAGenerator } = await import('./dna-generator.js');
    const generator = new DNAGenerator();
    
    const companyData = {
      name: target.companyName,
      industry: target.industry || 'Beratung',
      location: target.location || 'Deutschland'
    };
    
    const dna = generator.generate(companyData);
    
    console.log(`✅ Design-DNA generiert: ${dna.projectId}`);
    return dna;
  }

  async step5_assets(dna) {
    console.log(`\n🖼️ SCHITT 5: ASSETS — Generiere Bilder...`);
    
    const { default: AssetGenerator } = await import('./asset-generator.js');
    const generator = new AssetGenerator(dna);
    
    // Note: Without API keys, this will create prompts but not generate actual images
    const manifest = await generator.generateAll();
    
    console.log(`✅ Asset-Prompts erstellt`);
    return manifest;
  }

  async step6_build(dna, assets) {
    console.log(`\n🔨 SCHITT 6: BUILD — Entwickle Website...`);
    
    const { default: SiteBuilder } = await import('./builder.js');
    const builder = new SiteBuilder(dna, assets);
    
    const projectDir = await builder.build();
    
    console.log(`✅ Website gebaut: ${projectDir}`);
    return projectDir;
  }

  async step7_test(projectDir) {
    console.log(`\n🧪 SCHITT 7: TEST — Lighthouse CI + QA...`);
    
    // Run Lighthouse CI
    try {
      const { execSync } = await import('child_process');
      
      // Build the project first
      execSync('npm install && npm run build', {
        cwd: projectDir,
        stdio: 'pipe',
        timeout: 120000
      });
      
      console.log(`✅ Build erfolgreich`);
      
      // TODO: Run actual Lighthouse CI on the built output
      // For now, we verify the build succeeded
      
      const outDir = path.join(projectDir, 'out');
      if (fs.existsSync(outDir)) {
        const files = fs.readdirSync(outDir);
        console.log(`✅ Build-Output verifiziert (${files.length} Dateien)`);
        return { buildSuccess: true, files: files.length };
      }
      
      return { buildSuccess: true };
    } catch (err) {
      console.error(`❌ Test fehlgeschlagen: ${err.message}`);
      return { buildSuccess: false, error: err.message };
    }
  }

  async step8_pitch(company, audit, previewUrl) {
    console.log(`\n📧 SCHITT 8: PITCH — Sende personalisierte E-Mail...`);
    
    const { default: PitchBot } = await import('./pitch-bot.js');
    const bot = new PitchBot(company, audit, previewUrl);
    
    // Generate pitch content
    const subject = bot.generateSubject();
    const body = bot.generateBody();
    
    // Save pitch locally
    const pitchPath = path.join(
      __dirname, '..', 'clients', 
      `pitch-draft-${company.companyName?.replace(/\s+/g, '_') || 'unknown'}-${Date.now()}.json`
    );
    
    fs.writeFileSync(pitchPath, JSON.stringify({
      company: company.companyName,
      subject,
      body,
      previewUrl,
      createdAt: new Date().toISOString()
    }, null, 2));
    
    console.log(`✅ Pitch erstellt: ${pitchPath}`);
    console.log(`   Betreff: ${subject}`);
    
    // If we have an email, try to send
    if (company.email || company.contact_email) {
      await bot.sendEmail(company.email || company.contact_email);
    }
    
    return { subject, body, previewUrl };
  }

  async step9_deploy(projectDir) {
    console.log(`\n🚀 SCHITT 9: DEPLOY — Live-Schaltung...`);
    
    // Get project ID from directory
    const projectId = path.basename(projectDir);
    
    const { default: DeployBot } = await import('./deploy-bot.js');
    const bot = new DeployBot(projectId);
    
    const deployInfo = await bot.deploy();
    
    if (deployInfo) {
      console.log(`✅ Deployed: ${deployInfo.url}`);
      return deployInfo.url;
    }
    
    return null;
  }

  async runSingleCycle() {
    console.log('\n' + '='.repeat(60));
    console.log(`🤖 HERMES AUTONOMER BETRIEBS-LOOP — Iteration ${++this.iteration}`);
    console.log('='.repeat(60));
    
    const startTime = Date.now();
    
    try {
      // Step 1: Scout
      const targets = await this.step1_scout();
      if (targets.length === 0) {
        console.log('⚠️ Keine Ziele gefunden. Überspringe Cycle.');
        return;
      }
      
      // Step 2: Audit
      const audits = await this.step2_audit(targets);
      if (audits.length === 0) {
        console.log('⚠️ Keine auditierbaren Ziele. Überspringe Cycle.');
        return;
      }
      
      // Step 3: Filter
      const topTargets = await this.step3_filter(audits);
      
      // Process top candidates
      for (const target of topTargets.slice(0, 1)) { // Process 1 per cycle for now
        console.log(`\n🎯 Verarbeite: ${target.companyName}`);
        
        // Step 4: Design DNA
        const dna = await this.step4_dna(target);
        
        // Step 5: Assets
        const assets = await this.step5_assets(dna);
        
        // Step 6: Build
        const projectDir = await this.step6_build(dna, assets);
        
        // Step 7: Test
        const testResults = await this.step7_test(projectDir);
        
        // Step 8: Pitch (with preview URL placeholder)
        const previewUrl = `https://preview-hermes-${dna.projectId}.vercel.app`;
        const pitch = await this.step8_pitch(target, target, previewUrl);
        
        // Step 9: Deploy (creates actual preview)
        const deployUrl = await this.step9_deploy(projectDir);
        
        console.log(`\n✅ Cycle abgeschlossen für ${target.companyName}`);
        console.log(`   Preview: ${deployUrl || previewUrl}`);
      }
      
    } catch (err) {
      console.error('\n❌ Fehler im Cycle:', err.message);
      console.error(err.stack);
    }
    
    const duration = (Date.now() - startTime) / 1000;
    console.log(`\n⏱️ Cycle-Dauer: ${duration.toFixed(1)}s`);
    console.log('='.repeat(60));
  }

  async run() {
    this.isRunning = true;
    
    console.log('\n' + '='.repeat(60));
    console.log('🤖 HERMES AUTONOMER BETRIEBS-LOOP GESTARTET');
    console.log('='.repeat(60));
    console.log('Modus: Dauerschleife');
    console.log(`Sleep: ${this.config.LOOP?.sleep_minutes || '360'} Minuten zwischen Cycles`);
    console.log('='.repeat(60) + '\n');
    
    while (this.isRunning) {
      await this.runSingleCycle();
      
      const sleepMinutes = parseInt(this.config.LOOP?.sleep_minutes || '360');
      const sleepMs = sleepMinutes * 60 * 1000;
      
      console.log(`\n😴 Schlafe für ${sleepMinutes} Minuten...`);
      console.log(`   Nächster Cycle: ${new Date(Date.now() + sleepMs).toLocaleString()}`);
      
      await new Promise(resolve => setTimeout(resolve, sleepMs));
    }
  }

  stop() {
    console.log('\n🛑 HERMES Loop wird gestoppt...');
    this.isRunning = false;
  }
}

// Handle signals
process.on('SIGINT', () => {
  console.log('\nSIGINT empfangen...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nSIGTERM empfangen...');
  process.exit(0);
});

// Run if called directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const loop = new AutonomousLoop();
  
  // Check for single-run mode
  const singleRun = process.argv.includes('--single');
  
  if (singleRun) {
    loop.runSingleCycle().then(() => {
      console.log('\n✅ Einzel-Cycle abgeschlossen.');
      process.exit(0);
    }).catch(err => {
      console.error('Fehler:', err);
      process.exit(1);
    });
  } else {
    loop.run().catch(err => {
      console.error('Loop-Fehler:', err);
      process.exit(1);
    });
  }
}

export default AutonomousLoop;
