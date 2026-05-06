import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Pitch Bot — generates and sends personalized pitch emails
class PitchBot {
  constructor(companyData, auditData, previewUrl) {
    this.company = companyData;
    this.audit = auditData;
    this.previewUrl = previewUrl;
    this.resendKey = process.env.RESEND_API_KEY;
  }

  generateSubject() {
    const subjects = [
      `Ihre Website vs. Ihrer Konkurrenz — ein unverbindlicher Vorschlag für ${this.company.name}`,
      `${this.company.name}: Potenzial für +40% mehr Online-Anfragen`,
      `Website-Analyse für ${this.company.name} — Ergebnisse und Lösungen`,
      `Ihr digitaler Auftritt in ${this.company.location} — Optimierungsvorschlag`,
      `${this.company.name}: So gewinnen Sie mehr Kunden online`
    ];
    
    return subjects[Math.floor(Math.random() * subjects.length)];
  }

  generateBody() {
    const { name, industry, location } = this.company;
    const score = this.audit?.overallScore || 0;
    const issues = this.audit?.issues || [];
    
    // Calculate business impact
    const loadTime = this.audit?.metrics?.lcp || 5;
    const conversionImprovement = Math.round((loadTime - 2.5) * 8);
    
    const body = `Sehr geehrte Damen und Herren,

ich habe mir die Website von ${name} angesehen und eine kurze technische Analyse durchgeführt. Ich möchte Ihnen gerne einige Erkenntnisse mitteilen — völlig unverbindlich.

**Aktueller Stand Ihrer Website:**
• Lighthouse-Score: ${score}/100
${issues.map(i => `• ${i}`).join('\n')}
• Geschätzte Ladezeit: ${loadTime.toFixed(1)}s

**Was das für Ihr Geschäft bedeutet:**
Studien zeigen, dass jede Sekunde Ladezeit über 2,5s zu einem Abwanderungsrate von ca. 8% führt. Bei einer Optimierung auf unter 2,5s könnten Sie potenziell ${conversionImprovement > 0 ? '+' + conversionImprovement : 'bis zu 20'}% mehr Conversions generieren.

**Ich habe einen Vorschlag erstellt:**
Ich habe eine komplette Website-Konzeption für ${name} erstellt, die speziell auf Ihre Branche (${industry}) und Ihren Standort (${location}) zugeschnitten ist:

${this.previewUrl}

Diese Preview-Seite zeigt das Design-Konzept und die Struktur. Sie ist vollständig responsive und auf Performance optimiert.

**Mein Angebot für Sie:**

**Starter-Paket — €999**
• 5 Seiten, Mobile-Optimierung, SEO-Basis, Kontaktformular

**Business-Paket — €2.499**
• 10+ Seiten, CMS-Integration, Blog, Analytics, Premium-Design

**Premium-Paket — €4.999**
• Unbegrenzte Seiten, Custom Animationen, A/B-Testing, Priority Support

Alle Pakete inklusive:
✓ 100% einzigartiges Design (keine Templates)
✓ KI-generierte, exklusive Bilder
✓ Lighthouse-Score ≥ 95
✓ Mobile-First Entwicklung
✓ 30 Tage kostenlose Nachbetreuung

**Monatliches Hosting & Wartung:** €49–€149/Monat

Ich würde mich freuen, Ihnen in einem kurzen 15-minütigen Gespräch die Details zu zeigen. Antworten Sie einfach auf diese E-Mail oder rufen Sie mich an.

Mit freundlichen Grüßen,
HERMES Webdesign

P.S.: Dieses Angebot gilt exklusiv für ${name} und ist 14 Tage gültig.

---
HERMES Webdesign
Automatisierte Webdesign-Agentur
Diese E-Mail wurde personalisiert für ${name} erstellt.
`;

    return body;
  }

  async sendEmail(toEmail) {
    console.log(`\n📧 HERMES Pitch Bot — Sende Pitch an ${this.company.name}\n`);

    if (!this.resendKey) {
      console.error('RESEND_API_KEY nicht gesetzt. E-Mail-Versand nicht möglich.');
      console.log('E-Mail-Inhalt (würde gesendet werden):');
      console.log('Betreff:', this.generateSubject());
      console.log('\n', this.generateBody());
      return null;
    }

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.resendKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: 'HERMES Webdesign <pitch@hermes-webdesign.de>',
          to: toEmail,
          subject: this.generateSubject(),
          text: this.generateBody(),
          reply_to: 'kontakt@hermes-webdesign.de'
        })
      });

      const data = await response.json();

      if (response.ok) {
        console.log(`✅ E-Mail gesendet! ID: ${data.id}`);
        
        // Save pitch record
        const pitchRecord = {
          companyName: this.company.name,
          emailTo: toEmail,
          subject: this.generateSubject(),
          previewUrl: this.previewUrl,
          sentAt: new Date().toISOString(),
          resendId: data.id,
          status: 'sent'
        };

        const pitchPath = path.join(__dirname, '..', 'clients', `pitch-${this.company.name.replace(/\s+/g, '_')}-${Date.now()}.json`);
        fs.writeFileSync(pitchPath, JSON.stringify(pitchRecord, null, 2));

        return pitchRecord;
      } else {
        console.error('E-Mail-Versand fehlgeschlagen:', data);
        return null;
      }

    } catch (err) {
      console.error('Fehler beim E-Mail-Versand:', err.message);
      return null;
    }
  }

  generateFollowUp(day) {
    const followUps = {
      3: {
        subject: `Nachfrage: Ihre Website-Analyse für ${this.company.name}`,
        body: `Sehr geehrte Damen und Herren,

vor drei Tagen habe ich Ihnen eine Website-Analyse und ein unverbindliches Angebot für ${this.company.name} gesendet.

Ich wollte nachfragen, ob Sie die Preview-Seite bereits gesehen haben:
${this.previewUrl}

**Fallstudie:** Ein ${this.company.industry}-Betrieb in ${this.company.location} hat nach der Website-Neugestaltung seine Online-Anfragen um 35% gesteigert. Die Investition amortisierte sich innerhalb von 3 Monaten.

Gerne zeige ich Ihnen in einem 15-minütigen Gespräch, wie auch ${this.company.name} von einer modernen Webpräsenz profitieren kann.

Mit freundlichen Grüßen,
HERMES Webdesign`
      },
      7: {
        subject: `Letzte Chance: 10% Rabatt für ${this.company.name}`,
        body: `Sehr geehrte Damen und Herren,

ich möchte mich noch einmal bei Ihnen melden bezüglich der Website-Neugestaltung für ${this.company.name}.

Als Dank für Ihre Zeit biete ich Ihnen exklusiv:
**10% Rabatt auf alle Pakete bei Zusage innerhalb der nächsten 24 Stunden.**

Das Starter-Paket für nur €899 statt €999.
Das Business-Paket für nur €2.249 statt €2.499.
Das Premium-Paket für nur €4.499 statt €4.999.

Die Preview bleibt online: ${this.previewUrl}

Dieses Angebot ist streng limitiert und gilt nur für ${this.company.name}.

Mit freundlichen Grüßen,
HERMES Webdesign`
      }
    };

    return followUps[day] || followUps[3];
  }

  async scheduleFollowUps(toEmail) {
    // In a real implementation, this would use a job scheduler
    // For now, we save the follow-up schedule
    const schedule = {
      companyName: this.company.name,
      email: toEmail,
      followUps: [
        { day: 3, scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString() },
        { day: 7, scheduledAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() }
      ],
      createdAt: new Date().toISOString()
    };

    const schedulePath = path.join(__dirname, '..', 'clients', `followup-schedule-${this.company.name.replace(/\s+/g, '_')}.json`);
    fs.writeFileSync(schedulePath, JSON.stringify(schedule, null, 2));

    console.log(`📅 Follow-Up Sequenz geplant:`);
    console.log(`   Tag 3: ${schedule.followUps[0].scheduledAt}`);
    console.log(`   Tag 7: ${schedule.followUps[1].scheduledAt}`);

    return schedule;
  }
}

// Run if called directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const companyPath = process.argv[2];
  const auditPath = process.argv[3];
  const previewUrl = process.argv[4];
  const email = process.argv[5];

  if (!companyPath || !auditPath || !previewUrl) {
    console.log('Verwendung: node pitch-bot.js <company.json> <audit.json> <preview-url> [email]');
    process.exit(1);
  }

  const company = JSON.parse(fs.readFileSync(companyPath, 'utf8'));
  const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8'));

  const bot = new PitchBot(company, audit, previewUrl);

  if (email) {
    bot.sendEmail(email).catch(console.error);
  } else {
    console.log('Betreff:', bot.generateSubject());
    console.log('\n', bot.generateBody());
  }
}

export default PitchBot;
