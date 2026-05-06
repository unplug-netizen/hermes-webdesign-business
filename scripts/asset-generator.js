import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Asset Generator — creates AI-generated images for each project
class AssetGenerator {
  constructor(dna) {
    this.dna = dna;
    this.projectId = dna.projectId;
    this.assetsDir = path.join(__dirname, '..', 'assets', this.projectId);
  }

  generatePrompts() {
    const { company, assets, colors } = this.dna;
    const style = assets.style;
    const industry = company.industry;
    
    const prompts = {
      hero: this.buildHeroPrompt(industry, style, colors),
      product: [
        this.buildProductPrompt(industry, style, colors, 1),
        this.buildProductPrompt(industry, style, colors, 2),
        this.buildProductPrompt(industry, style, colors, 3)
      ],
      atmospheric: [
        this.buildAtmosphericPrompt(industry, style, colors, 1),
        this.buildAtmosphericPrompt(industry, style, colors, 2)
      ],
      texture: this.buildTexturePrompt(industry, style, colors),
      decorative: [
        this.buildDecorativePrompt(industry, style, colors, 1),
        this.buildDecorativePrompt(industry, style, colors, 2)
      ]
    };
    
    return prompts;
  }

  buildHeroPrompt(industry, style, colors) {
    const hue = colors.primary.h;
    const basePrompts = {
      'Gastronomie': `Professional food photography, hero shot of signature dish, ${style}, warm lighting with HSL(${hue}, 70%, 50%) tones, shallow depth of field, steam rising, rustic wooden table, editorial quality, 8k, photorealistic`,
      'Handwerk': `Artisan at work, close-up of skilled hands crafting, ${style}, natural workshop lighting, HSL(${hue}, 60%, 45%) color accents, dust particles in light, authentic documentary style, 8k`,
      'Gesundheit': `Calming wellness scene, spa interior or medical professional, ${style}, soft natural light, HSL(${hue}, 50%, 55%) soothing tones, clean minimal composition, peaceful atmosphere, 8k`,
      'Rechtsanwälte': `Prestigious law office interior, leather and wood, ${style}, dramatic side lighting, HSL(${hue}, 60%, 40%) deep tones, bookshelves, authority and trust, editorial, 8k`,
      'Immobilien': `Luxury property exterior at golden hour, ${style}, architectural photography, HSL(${hue}, 50%, 60%) sky tones, wide angle, premium real estate, 8k photorealistic`,
      'Fitness': `Dynamic athletic movement, gym environment, ${style}, high contrast lighting, HSL(${hue}, 80%, 50%) energetic tones, motion blur, power and determination, 8k`,
      'Beauty': `Elegant beauty product or model portrait, ${style}, soft diffused lighting, HSL(${hue}, 60%, 65%) glamorous tones, macro detail, luxury aesthetic, 8k`,
      'Beratung': `Modern office environment, professional meeting, ${style}, clean corporate lighting, HSL(${hue}, 40%, 50%) trustworthy tones, collaborative atmosphere, 8k`
    };
    
    return basePrompts[industry] || `Professional business scene, ${style}, modern aesthetic, HSL(${hue}, 60%, 50%) color palette, high quality, 8k`;
  }

  buildProductPrompt(industry, style, colors, index) {
    const hue = colors.secondary ? colors.secondary.h : colors.primary.h;
    const contexts = [
      'in use by customer',
      'detail shot showing quality',
      'lifestyle context showing benefit'
    ];
    
    return `Product photography, ${industry} offering, ${contexts[index - 1] || contexts[0]}, ${style}, HSL(${hue}, 65%, 55%) accent tones, professional studio or natural setting, sharp focus, 8k`;
  }

  buildAtmosphericPrompt(industry, style, colors, index) {
    const hue = colors.accent ? colors.accent.h : colors.primary.h;
    const moods = [
      'morning light, fresh start',
      'evening ambiance, warm glow',
      'overcast moody, contemplative'
    ];
    
    return `Atmospheric ${industry} scene, ${moods[index - 1] || moods[0]}, ${style}, HSL(${hue}, 50%, 60%) atmospheric tones, environmental storytelling, cinematic composition, 8k`;
  }

  buildTexturePrompt(industry, style, colors) {
    const hue = colors.primary.h;
    return `Abstract texture background, ${industry} inspired, ${style}, HSL(${hue}, 30%, 85%) soft tones, subtle pattern, suitable for website background, seamless, high resolution, 8k`;
  }

  buildDecorativePrompt(industry, style, colors, index) {
    const hue = colors.accent ? colors.accent.h : colors.primary.h;
    const types = [
      'geometric abstract shape',
      'organic flowing form',
      'architectural detail'
    ];
    
    return `Decorative element, ${types[index - 1] || types[0]}, ${style}, HSL(${hue}, 70%, 50%) vibrant tones, isolated on transparent or gradient background, design asset, 8k`;
  }

  async generateWithReplicate(prompt, filename) {
    const replicateApiToken = process.env.REPLICATE_API_TOKEN;
    
    if (!replicateApiToken) {
      console.warn('REPLICATE_API_TOKEN nicht gesetzt. Überspringe Bildgenerierung.');
      return null;
    }
    
    try {
      const response = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${replicateApiToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          version: 'stability-ai/stable-diffusion:ac732df83cea7fff18b8472768c88ad041fa750ff7682a21affe81863cbe77e4',
          input: {
            prompt: prompt,
            width: 1920,
            height: 1080,
            num_outputs: 1,
            num_inference_steps: 50,
            guidance_scale: 7.5
          }
        })
      });
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      // Poll for result
      const predictionId = data.id;
      let result = null;
      
      for (let i = 0; i < 60; i++) {
        await new Promise(r => setTimeout(r, 5000));
        
        const pollResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
          headers: { 'Authorization': `Token ${replicateApiToken}` }
        });
        
        const pollData = await pollResponse.json();
        
        if (pollData.status === 'succeeded') {
          result = pollData.output[0];
          break;
        } else if (pollData.status === 'failed') {
          throw new Error('Generation failed');
        }
      }
      
      if (result) {
        // Download image
        const imageResponse = await fetch(result);
        const buffer = await imageResponse.arrayBuffer();
        
        const filepath = path.join(this.assetsDir, `${filename}.png`);
        fs.writeFileSync(filepath, Buffer.from(buffer));
        
        return filepath;
      }
      
      return null;
    } catch (err) {
      console.error(`Fehler bei Bildgenerierung für ${filename}:`, err.message);
      return null;
    }
  }

  async optimizeImage(inputPath, outputName) {
    try {
      const sharp = await import('sharp');
      
      const outputDir = path.join(this.assetsDir, 'optimized');
      fs.mkdirSync(outputDir, { recursive: true });
      
      // Generate responsive sizes
      const sizes = [320, 640, 960, 1280, 1920];
      const outputs = [];
      
      for (const width of sizes) {
        const webpPath = path.join(outputDir, `${outputName}-${width}w.webp`);
        const avifPath = path.join(outputDir, `${outputName}-${outputName}-${width}w.avif`);
        
        await sharp(inputPath)
          .resize(width, null, { withoutEnlargement: true })
          .webp({ quality: 85, effort: 4 })
          .toFile(webpPath);
        
        await sharp(inputPath)
          .resize(width, null, { withoutEnlargement: true })
          .avif({ quality: 80, effort: 4 })
          .toFile(avifPath);
        
        outputs.push({
          width,
          webp: webpPath,
          avif: avifPath
        });
      }
      
      return outputs;
    } catch (err) {
      console.error('Optimierungsfehler:', err.message);
      return null;
    }
  }

  async generateAll() {
    console.log(`\n🖼️  HERMES Asset Generator — Projekt: ${this.projectId}\n`);
    
    fs.mkdirSync(this.assetsDir, { recursive: true });
    
    const prompts = this.generatePrompts();
    const manifest = {
      projectId: this.projectId,
      generatedAt: new Date().toISOString(),
      assets: {}
    };
    
    // Generate hero
    console.log('Generiere Hero-Bild...');
    const heroPath = await this.generateWithReplicate(prompts.hero, 'hero');
    if (heroPath) {
      manifest.assets.hero = {
        original: heroPath,
        alt: `Hero image for ${this.dna.company.name}`,
        prompts: prompts.hero
      };
    }
    
    // Generate product images
    for (let i = 0; i < prompts.product.length; i++) {
      console.log(`Generiere Produktbild ${i + 1}...`);
      const path = await this.generateWithReplicate(prompts.product[i], `product-${i + 1}`);
      if (path) {
        manifest.assets[`product-${i + 1}`] = {
          original: path,
          alt: `Product image ${i + 1} for ${this.dna.company.name}`,
          prompts: prompts.product[i]
        };
      }
    }
    
    // Generate atmospheric
    for (let i = 0; i < prompts.atmospheric.length; i++) {
      console.log(`Generiere Atmosphärenbild ${i + 1}...`);
      const path = await this.generateWithReplicate(prompts.atmospheric[i], `atmospheric-${i + 1}`);
      if (path) {
        manifest.assets[`atmospheric-${i + 1}`] = {
          original: path,
          alt: `Atmospheric image ${i + 1} for ${this.dna.company.name}`,
          prompts: prompts.atmospheric[i]
        };
      }
    }
    
    // Generate texture
    console.log('Generiere Textur...');
    const texturePath = await this.generateWithReplicate(prompts.texture, 'texture');
    if (texturePath) {
      manifest.assets.texture = {
        original: texturePath,
        alt: `Background texture for ${this.dna.company.name}`,
        prompts: prompts.texture
      };
    }
    
    // Generate decorative
    for (let i = 0; i < prompts.decorative.length; i++) {
      console.log(`Generiere Dekoration ${i + 1}...`);
      const path = await this.generateWithReplicate(prompts.decorative[i], `decorative-${i + 1}`);
      if (path) {
        manifest.assets[`decorative-${i + 1}`] = {
          original: path,
          alt: `Decorative element ${i + 1} for ${this.dna.company.name}`,
          prompts: prompts.decorative[i]
        };
      }
    }
    
    // Save manifest
    const manifestPath = path.join(this.assetsDir, 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    
    console.log(`\n✅ Asset-Generierung abgeschlossen`);
    console.log(`📁 Gespeichert in: ${this.assetsDir}`);
    
    return manifest;
  }
}

// Run if called directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // Example: load DNA and generate
  const dnaPath = process.argv[2];
  
  if (!dnaPath) {
    console.log('Verwendung: node asset-generator.js <path-to-dna.json>');
    process.exit(1);
  }
  
  const dna = JSON.parse(fs.readFileSync(dnaPath, 'utf8'));
  const generator = new AssetGenerator(dna);
  generator.generateAll().catch(console.error);
}

export default AssetGenerator;
