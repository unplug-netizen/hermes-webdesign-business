import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Deploy Bot — handles Vercel deployment and domain connection
class DeployBot {
  constructor(projectId) {
    this.projectId = projectId;
    this.projectDir = path.join(__dirname, '..', 'deployments', projectId);
    this.vercelToken = process.env.VERCEL_TOKEN;
  }

  async deploy() {
    console.log(`\n🚀 HERMES Deploy Bot — Projekt: ${this.projectId}\n`);

    if (!this.vercelToken) {
      console.error('VERCEL_TOKEN nicht gesetzt. Deployment nicht möglich.');
      return null;
    }

    // Check if project exists
    if (!fs.existsSync(this.projectDir)) {
      console.error(`Projektverzeichnis nicht gefunden: ${this.projectDir}`);
      return null;
    }

    try {
      // Install dependencies
      console.log('📦 Installiere Abhängigkeiten...');
      const { execSync } = await import('child_process');
      execSync('npm install', { 
        cwd: this.projectDir, 
        stdio: 'inherit',
        timeout: 120000 
      });

      // Build project
      console.log('🔨 Baue Projekt...');
      execSync('npm run build', { 
        cwd: this.projectDir, 
        stdio: 'inherit',
        timeout: 120000 
      });

      // Deploy to Vercel
      console.log('🚀 Deploye zu Vercel...');
      
      // Use Vercel CLI or API
      const deployOutput = execSync(
        `npx vercel --token ${this.vercelToken} --yes`,
        { 
          cwd: this.projectDir,
          encoding: 'utf8',
          timeout: 120000
        }
      );

      const deployUrl = deployOutput.trim().split('\n').pop();
      
      console.log(`✅ Deployment erfolgreich!`);
      console.log(`   URL: ${deployUrl}`);

      // Save deployment info
      const deployInfo = {
        projectId: this.projectId,
        deployedAt: new Date().toISOString(),
        url: deployUrl,
        status: 'preview'
      };

      const deployPath = path.join(this.projectDir, 'deployment.json');
      fs.writeFileSync(deployPath, JSON.stringify(deployInfo, null, 2));

      return deployInfo;

    } catch (err) {
      console.error('Deployment fehlgeschlagen:', err.message);
      return null;
    }
  }

  async connectDomain(domain) {
    console.log(`\n🔗 Verbinde Domain: ${domain}\n`);

    if (!this.vercelToken) {
      console.error('VERCEL_TOKEN nicht gesetzt.');
      return false;
    }

    try {
      const { execSync } = await import('child_process');
      
      execSync(
        `npx vercel domains add ${domain} --token ${this.vercelToken}`,
        {
          cwd: this.projectDir,
          stdio: 'inherit',
          timeout: 60000
        }
      );

      console.log(`✅ Domain ${domain} verbunden`);
      return true;

    } catch (err) {
      console.error('Domain-Verbindung fehlgeschlagen:', err.message);
      return false;
    }
  }

  async promoteToProduction() {
    console.log(`\n🌟 Promote zu Production\n`);

    try {
      const { execSync } = await import('child_process');
      
      const output = execSync(
        `npx vercel --prod --token ${this.vercelToken} --yes`,
        {
          cwd: this.projectDir,
          encoding: 'utf8',
          timeout: 120000
        }
      );

      const prodUrl = output.trim().split('\n').pop();
      
      console.log(`✅ Production Deployment: ${prodUrl}`);
      
      // Update deployment info
      const deployPath = path.join(this.projectDir, 'deployment.json');
      if (fs.existsSync(deployPath)) {
        const info = JSON.parse(fs.readFileSync(deployPath, 'utf8'));
        info.status = 'production';
        info.prodUrl = prodUrl;
        fs.writeFileSync(deployPath, JSON.stringify(info, null, 2));
      }

      return prodUrl;

    } catch (err) {
      console.error('Production deployment fehlgeschlagen:', err.message);
      return null;
    }
  }
}

// Run if called directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const projectId = process.argv[2];
  const action = process.argv[3] || 'deploy';
  const domain = process.argv[4];

  if (!projectId) {
    console.log('Verwendung: node deploy-bot.js <project-id> [deploy|domain|prod] [domain-name]');
    process.exit(1);
  }

  const bot = new DeployBot(projectId);

  if (action === 'deploy') {
    bot.deploy().catch(console.error);
  } else if (action === 'domain') {
    if (!domain) {
      console.log('Domain-Name erforderlich für domain-action');
      process.exit(1);
    }
    bot.connectDomain(domain).catch(console.error);
  } else if (action === 'prod') {
    bot.promoteToProduction().catch(console.error);
  }
}

export default DeployBot;
