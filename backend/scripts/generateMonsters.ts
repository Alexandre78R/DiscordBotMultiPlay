import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

interface Translation {
  name_en: string;
  name_fr: string;
  family?: string;
  stars?: number;
  element?: string;
}

async function scrapeWikiFR() {
  console.log("🚀 Début du scraping du wiki FR...\n");
  
  const browser = await puppeteer.launch({ 
    headless: false,
    defaultViewport: null 
  });
  
  const page = await browser.newPage();
  const translations: Translation[] = [];

  try {
    // Page principale de la liste des monstres
    const wikiURL = 'https://summonerswar.fandom.com/fr/wiki/Liste_des_monstres';
    console.log(`📥 Chargement de ${wikiURL}...`);
    
    await page.goto(wikiURL, { 
      waitUntil: "networkidle0",
      timeout: 60000 
    });

    await delay(3000);

    // Scraper les traductions
    const scraped = await page.evaluate(() => {
      const result: Translation[] = [];
      
      // Chercher tous les tableaux de monstres
      const tables = document.querySelectorAll('table.wikitable, table.article-table');
      
      tables.forEach(table => {
        const rows = table.querySelectorAll('tr');
        
        rows.forEach(row => {
          const cells = row.querySelectorAll('td');
          
          if (cells.length >= 2) {
            // Essayer de trouver le nom
            const nameCell = cells[0] || cells[1];
            const link = nameCell?.querySelector('a');
            const name = link?.textContent?.trim() || nameCell?.textContent?.trim();
            
            if (name && name.length > 0 && !name.includes('★')) {
              result.push({
                name_en: name,
                name_fr: name
              });
            }
          }
        });
      });
      
      // Aussi chercher les liens dans la page
      const monsterLinks = document.querySelectorAll('a[href*="/wiki/"]');
      monsterLinks.forEach(link => {
        const text = link.textContent?.trim();
        if (text && text.length > 2 && text.length < 50) {
          result.push({
            name_en: text,
            name_fr: text
          });
        }
      });
      
      return result;
    });

    console.log(`✓ ${scraped.length} entrées trouvées sur la page principale`);
    translations.push(...scraped);

    // Sauvegarder le HTML pour debug
    const html = await page.content();
    const debugPath = path.join(process.cwd(), "data", "wiki_debug.html");
    fs.writeFileSync(debugPath, html);
    console.log(`💾 HTML sauvegardé : ${debugPath}`);

  } catch (error) {
    console.error("❌ Erreur lors du scraping:", error);
  } finally {
    await browser.close();
  }

  return translations;
}

async function scrapeAlternativeSource() {
  console.log("\n🚀 Tentative avec source alternative...\n");
  
  const browser = await puppeteer.launch({ 
    headless: false,
    defaultViewport: null 
  });
  
  const page = await browser.newPage();
  const translations: Record<string, string> = {};

  try {
    // Essayer summonerswar.co (site communautaire)
    const url = 'https://summonerswar.co/monsters/';
    console.log(`📥 Chargement de ${url}...`);
    
    await page.goto(url, { 
      waitUntil: "networkidle0",
      timeout: 60000 
    });

    await delay(3000);

    const scraped = await page.evaluate(() => {
      const result: Record<string, string> = {};
      
      // Chercher les cartes de monstres
      const cards = document.querySelectorAll('[class*="monster"], [class*="card"]');
      
      cards.forEach(card => {
        const name = card.querySelector('[class*="name"]')?.textContent?.trim();
        if (name && name.length > 0) {
          result[name] = name;
        }
      });
      
      return result;
    });

    console.log(`✓ ${Object.keys(scraped).length} monstres trouvés`);
    Object.assign(translations, scraped);

  } catch (error) {
    console.error("❌ Erreur:", error);
  } finally {
    await browser.close();
  }

  return translations;
}

async function main() {
  console.log("🌍 Récupération des traductions françaises de Summoners War\n");
  console.log("=".repeat(60));

  // Créer le dossier data
  const outDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  // Méthode 1: Wiki FR
  const wikiTranslations = await scrapeWikiFR();
  
  // Dédupliquer
  const uniqueTranslations = Array.from(
    new Map(wikiTranslations.map(t => [t.name_en, t])).values()
  );

  console.log("\n" + "=".repeat(60));
  console.log(`✅ Total de traductions récupérées : ${uniqueTranslations.length}`);

  // Sauvegarder en JSON
  const translationsPath = path.join(outDir, "translations_fr.json");
  fs.writeFileSync(
    translationsPath, 
    JSON.stringify(uniqueTranslations, null, 2), 
    "utf-8"
  );

  // Créer aussi un dictionnaire simple
  const dictPath = path.join(outDir, "translations_dict.json");
  const dict: Record<string, string> = {};
  uniqueTranslations.forEach(t => {
    dict[t.name_en] = t.name_fr;
  });
  fs.writeFileSync(
    dictPath, 
    JSON.stringify(dict, null, 2), 
    "utf-8"
  );

  console.log(`💾 Fichier détaillé : ${translationsPath}`);
  console.log(`💾 Dictionnaire simple : ${dictPath}`);

  // Afficher quelques exemples
  console.log("\n📋 Exemples de traductions:");
  uniqueTranslations.slice(0, 20).forEach(t => {
    console.log(`  - ${t.name_en} → ${t.name_fr}`);
  });

  console.log("\n" + "=".repeat(60));
}

main().catch(console.error);