import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('SUPABASE_URL und SUPABASE_KEY müssen gesetzt sein');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const schemaSQL = `
-- Companies Table
CREATE TABLE IF NOT EXISTS companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT,
  location TEXT,
  website_url TEXT,
  audit_score INTEGER DEFAULT 0,
  status TEXT DEFAULT 'prospect',
  contact_email TEXT,
  dossier_json JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects Table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  design_dna_json JSONB DEFAULT '{}',
  assets_manifest JSONB DEFAULT '{}',
  repo_url TEXT,
  live_url TEXT,
  cms_url TEXT,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pitches Table
CREATE TABLE IF NOT EXISTS pitches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  sent_at TIMESTAMP WITH TIME ZONE,
  opened BOOLEAN DEFAULT FALSE,
  responded BOOLEAN DEFAULT FALSE,
  package_tier TEXT,
  email_subject TEXT,
  email_body TEXT,
  preview_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Assets Table
CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  type TEXT,
  size_bytes INTEGER,
  dimensions JSONB,
  alt_text TEXT,
  url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audits Table
CREATE TABLE IF NOT EXISTS audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  lighthouse_score JSONB,
  mobile_friendly BOOLEAN,
  has_https BOOLEAN,
  load_time_ms INTEGER,
  seo_issues JSONB DEFAULT '[]',
  design_age_estimate INTEGER,
  screenshot_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_companies_status ON companies(status);
CREATE INDEX IF NOT EXISTS idx_companies_audit_score ON companies(audit_score);
CREATE INDEX IF NOT EXISTS idx_projects_company ON projects(company_id);
CREATE INDEX IF NOT EXISTS idx_pitches_project ON pitches(project_id);
CREATE INDEX IF NOT EXISTS idx_audits_company ON audits(company_id);

-- Enable RLS (Row Level Security)
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE pitches ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
`;

async function setupDatabase() {
  console.log('HERMES: Initialisiere Datenbank...');
  
  try {
    // Execute schema SQL via Supabase REST API
    const { error } = await supabase.rpc('exec_sql', { sql: schemaSQL });
    
    if (error) {
      console.warn('RPC exec_sql nicht verfügbar, versuche direkte Tabelle-Prüfung...');
      
      // Check if tables exist by querying
      const { data: companies, error: companiesError } = await supabase
        .from('companies')
        .select('id')
        .limit(1);
      
      if (companiesError && companiesError.code === '42P01') {
        console.error('Tabellen existieren nicht. Bitte führe das SQL in der Supabase Console aus.');
        console.log('\n--- SQL zum Kopieren ---\n');
        console.log(schemaSQL);
        console.log('\n--- Ende SQL ---\n');
        
        // Save SQL to file for manual execution
        fs.writeFileSync(path.join(process.cwd(), 'database-schema.sql'), schemaSQL);
        console.log('SQL auch gespeichert in: database-schema.sql');
      } else {
        console.log('Tabellen existieren bereits oder wurden erstellt.');
      }
    } else {
      console.log('Datenbank-Schema erfolgreich erstellt!');
    }
    
    console.log('Setup abgeschlossen.');
  } catch (err) {
    console.error('Fehler beim Setup:', err.message);
    process.exit(1);
  }
}

setupDatabase();
