import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";

interface Monster {
  name: string;
  awakened_name: string;
  element: string;
  stars: number;
  type: string;
  awaken_bonus: string;
  link: string;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function scrapeSwarfarmBestiary() {
  const browser = await puppeteer.launch({ 
    headless: false,
    defaultViewport: null 
  });
  
  const page = await browser.newPage();
  const monsters: Monster[] = [];
  let currentPage = 1;
  const maxPages = 100;

  while (currentPage <= maxPages) {
    const url = `https://swarfarm.com/bestiary/?page=${currentPage}`;
    console.log(`\nScraping page ${currentPage}...`);
    
    try {
      await page.goto(url, { 
        waitUntil: "domcontentloaded",
        timeout: 30000 
      });

      // Attendre spécifiquement le tableau
      await page.waitForSelector('table tbody tr', { timeout: 15000 });
      
      // Attendre que les données soient vraiment chargées
      await delay(3000);

      // Debug: voir combien de lignes on a
      const rowCount = await page.evaluate(() => {
        return document.querySelectorAll('table tbody tr').length;
      });
      console.log(`Lignes de tableau trouvées: ${rowCount}`);

      // Si on a trouvé des lignes, debugger la première
      if (currentPage === 1 && rowCount > 0) {
        const firstRowDebug = await page.evaluate(() => {
          const firstRow = document.querySelector('table tbody tr');
          if (!firstRow) return null;
          
          const cells = firstRow.querySelectorAll('td');
          return {
            cellCount: cells.length,
            cell0HTML: cells[0]?.innerHTML,
            cell0Text: cells[0]?.textContent,
            cell1HTML: cells[1]?.innerHTML,
            cell2HTML: cells[2]?.innerHTML,
            cell3Text: cells[3]?.textContent,
            cell4Text: cells[4]?.textContent,
          };
        });
        console.log("\nDEBUG première ligne:", JSON.stringify(firstRowDebug, null, 2));
      }

      // Extraire les monstres
      const pageMonsters: Monster[] = await page.evaluate(() => {
        const result: Monster[] = [];
        const rows = document.querySelectorAll('table tbody tr');
        
        console.log(`[Browser] Traitement de ${rows.length} lignes`);
        
        rows.forEach((row, index) => {
          const cells = row.querySelectorAll('td');
          
          // Debug pour la première ligne
          if (index === 0) {
            console.log(`[Browser] Première ligne: ${cells.length} cellules`);
          }
          
          if (cells.length === 0) {
            console.log(`[Browser] Ligne ${index}: 0 cellules, skip`);
            return;
          }

          try {
            // Colonne 0: Nom et lien
            const nameCell = cells[0];
            const linkEl = nameCell?.querySelector('a');
            const link = linkEl?.getAttribute('href') || "";
            
            // Essayer plusieurs façons de récupérer le nom
            let name = "";
            if (linkEl) {
              name = linkEl.textContent?.trim() || 
                     linkEl.getAttribute('title')?.trim() || 
                     "";
            }
            
            const awakened_name = name;

            // Colonne 1: Élément
            let element = "Unknown";
            if (cells[1]) {
              const elementImg = cells[1].querySelector('img');
              element = elementImg?.getAttribute('alt') || 
                       elementImg?.getAttribute('title') || 
                       cells[1].textContent?.trim() || 
                       "Unknown";
            }

            // Colonne 2: Étoiles
            let stars = 0;
            if (cells[2]) {
              const starsImg = cells[2].querySelectorAll('img');
              stars = starsImg.length;
              
              if (stars === 0) {
                const starsText = cells[2].textContent?.trim() || "0";
                const match = starsText.match(/\d+/);
                stars = match ? parseInt(match[0], 10) : 0;
              }
            }

            // Colonne 3: Type
            const type = cells[3]?.textContent?.trim() || "Unknown";

            // Colonne 4: Bonus d'éveil
            const awaken_bonus = cells[4]?.textContent?.trim() || "Unknown";

            if (name && link) {
              result.push({ 
                name, 
                awakened_name,
                element, 
                stars, 
                type, 
                awaken_bonus, 
                link: link.startsWith('http') ? link : `https://swarfarm.com${link}`
              });
            } else if (index < 3) {
              console.log(`[Browser] Ligne ${index}: name="${name}", link="${link}"`);
            }
          } catch (err) {
            console.error(`[Browser] Erreur ligne ${index}:`, err);
          }
        });

        console.log(`[Browser] Résultat: ${result.length} monstres extraits`);
        return result;
      });

      console.log(`Monstres extraits: ${pageMonsters.length}`);

      if (pageMonsters.length === 0) {
        console.log("⚠️  Aucun monstre trouvé. Arrêt.");
        
        // Sauvegarder le HTML pour debug
        const html = await page.content();
        fs.writeFileSync('debug_page.html', html);
        console.log("HTML sauvegardé dans debug_page.html");
        break;
      }

      monsters.push(...pageMonsters);
      console.log(`✓ ${pageMonsters.length} monstres récupérés (Total: ${monsters.length})`);

      // Afficher quelques exemples
      if (currentPage === 1) {
        console.log("\n📋 Exemples de monstres:");
        pageMonsters.slice(0, 5).forEach(m => {
          console.log(`  - ${m.name} (${m.element}) ★${m.stars} - ${m.type}`);
        });
      }

      // Chercher le bouton next
      const hasNextPage = await page.evaluate(() => {
        const nextLink = document.querySelector('a[rel="next"]');
        return nextLink !== null && !nextLink.classList.contains('disabled');
      });

      if (!hasNextPage) {
        console.log("\n🏁 Plus de pages à scraper.");
        break;
      }

      currentPage++;
      await delay(1500);

    } catch (error) {
      console.error(`❌ Erreur sur la page ${currentPage}:`, error);
      if (monsters.length > 0) {
        console.log(`💾 Sauvegarde de ${monsters.length} monstres...`);
        break;
      } else {
        throw error;
      }
    }
  }

  await browser.close();

  // Dédupliquer
  const uniqueMonsters = Array.from(
    new Map(monsters.map(m => [m.link, m])).values()
  );

  // Sauvegarder
  const outDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  
  const outPath = path.join(outDir, "swarfarm_bestiary.json");
  fs.writeFileSync(outPath, JSON.stringify(uniqueMonsters, null, 2), "utf-8");

  console.log("\n" + "=".repeat(50));
  console.log("✅ Scraping terminé !");
  console.log(`📊 Total: ${uniqueMonsters.length} monstres`);
  console.log(`💾 Fichier: ${outPath}`);
  console.log("=".repeat(50));
}

scrapeSwarfarmBestiary().catch(console.error);