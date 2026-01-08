import fs from "fs";
import path from "path";

interface Monster {
  id: number;
  name: string;
  com2us_id: number;
  family_id: number;
  image_filename: string;
  element: string;
  archetype: string;
  base_stars: number;
  obtainable: boolean;
  can_awaken: boolean;
  is_awakened: boolean;
  awaken_bonus: string;
  skills: any[];
  leader_skill: any;
  base_hp: number;
  base_attack: number;
  base_defense: number;
  speed: number;
  crit_rate: number;
  crit_damage: number;
  resistance: number;
  accuracy: number;
  raw_hp: number;
  raw_attack: number;
  raw_defense: number;
  max_lvl_hp: number;
  max_lvl_attack: number;
  max_lvl_defense: number;
}

interface ApiResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Monster[];
}

interface Stats {
  total_monsters: number;
  by_element: Record<string, number>;
  by_type: Record<string, number>;
  by_stars: Record<string, number>;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Fonction pour formater le nom du monstre
function formatMonsterName(monster: Monster): string {
  // Exception pour les Homunculus : ajouter le type entre parenthèses
  if (monster.name.includes('Homunculus')) {
    return `${monster.name} (${monster.element})`;
  }
  
  // Pour les autres monstres, garder le nom normal
  return monster.name;
}

async function fetchAllMonsters() {
  const allMonsters: Monster[] = [];
  let nextUrl: string | null = "https://swarfarm.com/api/v2/monsters/";
  let pageNumber = 1;

  while (nextUrl) {
    console.log(`\n📥 Récupération page ${pageNumber}...`);
    
    try {
      const response = await fetch(nextUrl);
      
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
      }

      const data: ApiResponse = await response.json();
      
      console.log(`✓ ${data.results.length} monstres récupérés`);
      allMonsters.push(...data.results);
      
      if (pageNumber === 1) {
        console.log("\n📋 Exemples de monstres:");
        data.results.slice(0, 3).forEach(m => {
          console.log(`  - ${m.name} (${m.element}) ★${m.base_stars} - ${m.archetype}`);
          console.log(`    HP: ${m.base_hp}, ATK: ${m.base_attack}, DEF: ${m.base_defense}, SPD: ${m.speed}`);
        });
      }

      nextUrl = data.next;
      pageNumber++;

      if (nextUrl) {
        await delay(500);
      }

    } catch (error) {
      console.error(`❌ Erreur lors de la récupération:`, error);
      break;
    }
  }

  return allMonsters;
}

async function main() {
  console.log("🚀 Début de la récupération des monstres via l'API Swarfarm...\n");
  
  const monsters = await fetchAllMonsters();

  console.log(`\n💾 Préparation de la sauvegarde de ${monsters.length} monstres...`);

  // Créer le dossier data
  const outDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  // Créer une version simplifiée avec nom formaté
  const simplifiedMonsters = monsters.map(m => ({
    id: m.id,
    name: formatMonsterName(m), // Nom formaté pour les Homunculus
    original_name: m.name, // Nom original de l'API
    element: m.element,
    stars: m.base_stars,
    type: m.archetype,
    awakened: m.is_awakened,
    awaken_bonus: m.awaken_bonus,
    stats: {
      hp: m.base_hp,
      attack: m.base_attack,
      defense: m.base_defense,
      speed: m.speed,
      crit_rate: m.crit_rate,
      crit_damage: m.crit_damage,
      resistance: m.resistance,
      accuracy: m.accuracy
    },
    image: `https://swarfarm.com/static/herders/images/monsters/${m.image_filename}`
  }));

  const simplifiedPath = path.join(outDir, "swarfarm_monsters_simple.json");
  fs.writeFileSync(simplifiedPath, JSON.stringify(simplifiedMonsters, null, 2), "utf-8");

  // Vérifier les Homunculus
  const homunculus = simplifiedMonsters.filter(m => m.original_name.includes('Homunculus'));
  if (homunculus.length > 0) {
    console.log(`\n🧪 ${homunculus.length} Homunculus trouvés:`);
    homunculus.forEach(h => {
      console.log(`  - ${h.name} (${h.element})`);
    });
  }

  // Calculer les statistiques
  const elementStats: Record<string, number> = {};
  const archetypeStats: Record<string, number> = {};
  const starsStats: Record<string, number> = {};

  monsters.forEach(m => {
    elementStats[m.element] = (elementStats[m.element] || 0) + 1;
    archetypeStats[m.archetype] = (archetypeStats[m.archetype] || 0) + 1;
    const starKey = `${m.base_stars}`;
    starsStats[starKey] = (starsStats[starKey] || 0) + 1;
  });

  // Créer l'objet stats
  const stats: Stats = {
    total_monsters: monsters.length,
    by_element: elementStats,
    by_type: archetypeStats,
    by_stars: starsStats,
  };

  // Sauvegarder les stats
  const statsPath = path.join(outDir, "swarfarm_stats.json");
  fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2), "utf-8");

  // Afficher les statistiques
  console.log("\n" + "=".repeat(60));
  console.log("✅ Récupération terminée !");
  console.log(`📊 Total de monstres : ${monsters.length}`);
  console.log(`💾 Données simplifiées : ${simplifiedPath}`);
  console.log(`💾 Statistiques : ${statsPath}`);
  
  console.log("\n📈 Répartition par élément:");
  Object.entries(elementStats)
    .sort((a, b) => b[1] - a[1])
    .forEach(([element, count]) => {
      console.log(`  ${element.padEnd(10)}: ${count}`);
    });

  console.log("\n📈 Répartition par type:");
  Object.entries(archetypeStats)
    .sort((a, b) => b[1] - a[1])
    .forEach(([archetype, count]) => {
      console.log(`  ${archetype.padEnd(15)}: ${count}`);
    });
  
  console.log("\n📈 Répartition par étoiles:");
  Object.entries(starsStats)
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .forEach(([stars, count]) => {
      console.log(`  ${"★".repeat(Number(stars))} (${stars}★): ${count}`);
    });

  console.log("=".repeat(60));
}

main().catch(console.error);