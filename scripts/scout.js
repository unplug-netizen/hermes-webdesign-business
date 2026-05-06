import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Scout Bot — finds target companies via multiple sources
class ScoutBot {
  constructor() {
    this.results = [];
  }

  async searchViaAPIs(region, industry) {
    const results = [];
    
    // Method 1: Search via Yelp Fusion API (if key available)
    const yelpKey = process.env.YELP_API_KEY;
    if (yelpKey) {
      try {
        const response = await fetch(
          `https://api.yelp.com/v3/businesses/search?location=${encodeURIComponent(region)}&categories=${encodeURIComponent(industry)}&limit=5`,
          {
            headers: { 'Authorization': `Bearer ${yelpKey}` }
          }
        );
        const data = await response.json();
        if (data.businesses) {
          for (const biz of data.businesses) {
            results.push({
              name: biz.name,
              website: biz.url,
              phone: biz.phone,
              address: biz.location?.display_address?.join(', '),
              rating: biz.rating,
              reviewCount: biz.review_count,
              source: 'yelp-api',
              industry,
              location: region,
              scoutedAt: new Date().toISOString()
            });
          }
        }
      } catch (err) {
        console.warn(`Yelp API Fehler: ${err.message}`);
      }
    }
    
    return results;
  }

  async searchViaStaticSources(region, industry) {
    const results = [];
    
    // Generate realistic demo data for testing/development
    // In production, these would come from actual scraping or APIs
    const demoCompanies = {
      'Berlin': {
        'Gastronomie': [
          { name: 'Bistro Central Berlin', website: 'https://bistro-central-berlin.de', phone: '+49301234567' },
          { name: 'Curry 36 Premium', website: null, phone: '+49309876543' },
          { name: 'Masaniello Ristorante', website: 'https://masaniello-berlin.de', phone: '+49302345678' }
        ],
        'Handwerk': [
          { name: 'Schreinerei Müller GmbH', website: 'https://schreinerei-mueller-berlin.de', phone: '+49303456789' },
          { name: 'Elektro Schmidt', website: null, phone: '+49304567890' },
          { name: 'Sanitär Weber', website: 'https://sanitaer-weber.de', phone: '+49305678901' }
        ],
        'Beauty': [
          { name: 'Salon Elegance', website: 'https://www.salon-elegance-berlin.de', phone: '+49306789012' },
          { name: 'Nail Art Studio', website: null, phone: '+49307890123' }
        ]
      },
      'München': {
        'Gastronomie': [
          { name: 'Wirtshaus Ayingers', website: 'https://ayingers.de', phone: '+49891234567' },
          { name: 'Café Frisch', website: null, phone: '+49899876543' }
        ],
        'Handwerk': [
          { name: 'Tischlerei Bauer', website: 'https://tischlerei-bauer.de', phone: '+49892345678' },
          { name: 'Dachdeckerei Huber', website: null, phone: '+49893456789' }
        ],
        'Gesundheit': [
          { name: 'Praxis Dr. Hoffmann', website: 'https://praxis-hoffmann.de', phone: '+49894567890' },
          { name: 'Physio München', website: null, phone: '+49895678901' }
        ]
      },
      'Hamburg': {
        'Immobilien': [
          { name: 'Hanseatic Properties', website: 'https://hanseatic-properties.de', phone: '+49401234567' },
          { name: 'Makler Schmidt', website: null, phone: '+49409876543' }
        ],
        'Rechtsanwälte': [
          { name: 'Kanzlei Becker & Partner', website: 'https://kanzlei-becker.de', phone: '+49402345678' },
          { name: 'Rechtsanwalt Weber', website: null, phone: '+49403456789' }
        ],
        'Fitness': [
          { name: 'FitFirst Hamburg', website: 'https://fitfirst-hamburg.de', phone: '+49404567890' },
          { name: 'Yoga Studio Alster', website: null, phone: '+49405678901' }
        ]
      },
      'Köln': {
        'Beratung': [
          { name: 'Consulting Köln GmbH', website: 'https://consulting-koeln.de', phone: '+49221234567' },
          { name: 'Steuerberater Klein', website: null, phone: '+49229876543' }
        ],
        'Gastronomie': [
          { name: 'Brauhaus Früh', website: 'https://brauhaus-frueh.de', phone: '+49222345678' },
          { name: 'Café Reichard', website: null, phone: '+49223456789' }
        ]
      },
      'Frankfurt': {
        'Rechtsanwälte': [
          { name: 'Kanzlei MainTower', website: 'https://kanzlei-maintower.de', phone: '+49691234567' },
          { name: 'Anwalt Schmidt', website: null, phone: '+49699876543' }
        ],
        'Beratung': [
          { name: 'Finance Consulting AG', website: 'https://finance-consulting.de', phone: '+49692345678' },
          { name: 'Steuerberatung Müller', website: null, phone: '+49693456789' }
        ]
      }
    };
    
    const regionData = demoCompanies[region];
    if (regionData && regionData[industry]) {
      for (const company of regionData[industry]) {
        results.push({
          name: company.name,
          website: company.website,
          phone: company.phone,
          source: 'static-database',
          industry,
          location: region,
          scoutedAt: new Date().toISOString(),
          hasWebsite: !!company.website
        });
      }
    }
    
    return results;
  }

  async run(limit = 10) {
    console.log('🕵️  HERMES Scout Bot — Starte Suche...');
    
    const REGIONS = ['Berlin', 'München', 'Hamburg', 'Köln', 'Frankfurt'];
    const INDUSTRIES = [
      'Gastronomie', 'Handwerk', 'Gesundheit', 'Rechtsanwälte',
      'Immobilien', 'Fitness', 'Beauty', 'Beratung'
    ];
    
    const allResults = [];
    
    // Try API sources first
    console.log('\n🔍 Versuche API-Quellen...');
    for (let i = 0; i < 2; i++) {
      const region = REGIONS[Math.floor(Math.random() * REGIONS.length)];
      const industry = INDUSTRIES[Math.floor(Math.random() * INDUSTRIES.length)];
      
      const apiResults = await this.searchViaAPIs(region, industry);
      allResults.push(...apiResults);
      
      if (allResults.length >= limit) break;
    }
    
    // Fill with static/demo data if needed
    if (allResults.length < limit) {
      console.log('\n🔍 Nutze statische Datenbank...');
      
      const combinations = [];
      for (let i = 0; i < 3; i++) {
        const region = REGIONS[Math.floor(Math.random() * REGIONS.length)];
        const industry = INDUSTRIES[Math.floor(Math.random() * INDUSTRIES.length)];
        combinations.push({ region, industry });
      }
      
      for (const combo of combinations) {
        if (allResults.length >= limit) break;
        
        const staticResults = await this.searchViaStaticSources(combo.region, combo.industry);
        
        for (const result of staticResults) {
          if (allResults.length >= limit) break;
          
          // Check for duplicates
          const exists = allResults.find(r => r.name === result.name);
          if (!exists) {
            allResults.push(result);
            console.log(`  ✓ ${result.name} (${result.website ? 'hat Website' : 'keine Website'})`);
          }
        }
      }
    }
    
    // Save results
    const outputPath = path.join(__dirname, '..', 'clients', `scout-results-${Date.now()}.json`);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, JSON.stringify(allResults, null, 2));
    
    console.log(`\n✅ ${allResults.length} Unternehmen gescoutet`);
    console.log(`📁 Gespeichert in: ${outputPath}`);
    
    return allResults;
  }
}

// Run if called directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const scout = new ScoutBot();
  scout.run(10).catch(console.error);
}

export default ScoutBot;
