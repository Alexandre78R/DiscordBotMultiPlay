import fs from "fs";
import path from "path";

interface Monster {
  id: number;
  name: string;
  element: string;
  stars: number;
  type: string;
  awakened: boolean;
  awaken_bonus: string;
  stats: {
    hp: number;
    attack: number;
    defense: number;
    speed: number;
    crit_rate: number;
    crit_damage: number;
    resistance: number;
    accuracy: number;
  };
  image: string;
}

interface DuplicateGroup {
  name: string;
  count: number;
  monsters: Array<{
    id: number;
    element: string;
    stars: number;
    type: string;
    awakened: boolean;
    image: string;
  }>;
}

// Fonction pour obtenir la clé unique d'un monstre
function getMonsterKey(monster: Monster): string {
  // Exception pour les Homunculus : utiliser le element comme discriminant
  if (monster.name.includes('Homunculus')) {
    return `${monster.name} (${monster.element})`;
  }
  
  // Pour les autres monstres, juste le nom
  return monster.name;
}

async function findDuplicateMonsters() {
  console.log("🔍 Recherche des doublons de noms...\n");

  // Lire le fichier
  const dataPath = path.join(process.cwd(), "data", "swarfarm_monsters_simple.json");
  
  if (!fs.existsSync(dataPath)) {
    console.error(`❌ Fichier non trouvé : ${dataPath}`);
    console.log("💡 Lancez d'abord : npm run generate:monsters");
    return;
  }

  const monsters: Monster[] = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

  console.log(`📊 Analyse de ${monsters.length} monstres...\n`);

  // Grouper par clé unique
  const nameGroups = new Map<string, Monster[]>();

  monsters.forEach(monster => {
    const key = getMonsterKey(monster);
    const existing = nameGroups.get(key) || [];
    existing.push(monster);
    nameGroups.set(key, existing);
  });

  // Filtrer uniquement les doublons (nom utilisé 2 fois ou plus)
  const duplicates: DuplicateGroup[] = [];

  nameGroups.forEach((group, name) => {
    if (group.length > 3) {
      duplicates.push({
        name: name,
        count: group.length,
        monsters: group.map(m => ({
          id: m.id,
          element: m.element,
          stars: m.stars,
          type: m.type,
          awakened: m.awakened,
          image: m.image
        }))
      });
    }
  });

  // Trier par nombre de doublons (du plus élevé au plus bas)
  duplicates.sort((a, b) => b.count - a.count);

  console.log(`🎯 ${duplicates.length} noms en doublon trouvés\n`);

  // Afficher les résultats
  console.log("📋 Top 20 des doublons :");
  duplicates.slice(0, 20).forEach((dup, index) => {
    console.log(`\n${index + 1}. "${dup.name}" (${dup.count} occurrences) :`);
    dup.monsters.forEach(m => {
      const awakened = m.awakened ? "⭐" : "";
      console.log(`   - ID ${m.id}: ${m.element} ★${m.stars} ${m.type} ${awakened}`);
    });
  });

  // Créer un fichier détaillé avec tous les doublons
  const outDir = path.join(process.cwd(), "data");
  const duplicatesPath = path.join(outDir, "monsters_duplicates.json");
  
  fs.writeFileSync(
    duplicatesPath,
    JSON.stringify(duplicates, null, 2),
    "utf-8"
  );

  // Créer aussi une version simplifiée (juste les noms)
  const duplicateNamesPath = path.join(outDir, "monsters_duplicate_names.json");
  const duplicateNames = duplicates.map(d => ({
    name: d.name,
    count: d.count
  }));
  
  fs.writeFileSync(
    duplicateNamesPath,
    JSON.stringify(duplicateNames, null, 2),
    "utf-8"
  );

  // Statistiques
  console.log("\n" + "=".repeat(60));
  console.log("✅ Analyse terminée !");
  console.log(`📊 Total de doublons : ${duplicates.length}`);
  console.log(`💾 Fichier détaillé : ${duplicatesPath}`);
  console.log(`💾 Liste des noms : ${duplicateNamesPath}`);

  // Stats par nombre d'occurrences
  const occurrenceStats: Record<number, number> = {};
  duplicates.forEach(d => {
    occurrenceStats[d.count] = (occurrenceStats[d.count] || 0) + 1;
  });

  console.log("\n📈 Répartition des doublons :");
  Object.entries(occurrenceStats)
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .forEach(([count, total]) => {
      console.log(`  ${count} occurrences : ${total} noms`);
    });

  // Identifier les possibles collabs (beaucoup de variantes)
  const possibleCollabs = duplicates.filter(d => d.count >= 5);
  
  if (possibleCollabs.length > 0) {
    console.log("\n🎮 Possibles collaborations/événements (5+ variantes) :");
    possibleCollabs.forEach(collab => {
      console.log(`  - "${collab.name}" (${collab.count} versions)`);
    });
  }

  console.log("=".repeat(60));
}

findDuplicateMonsters().catch(console.error);