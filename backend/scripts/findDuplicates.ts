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

async function generateDuplicateNames() {
  console.log("🔍 Recherche des doublons de noms (count >= 3)...");

  // Lire le fichier
  const dataPath = path.join(process.cwd(), "data", "swarfarm_monsters_simple.json");
  if (!fs.existsSync(dataPath)) {
    console.error(`❌ Fichier non trouvé : ${dataPath}`);
    console.log("💡 Lancez d'abord : npm run generate:monsters");
    return;
  }

  const monsters: Monster[] = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
  console.log(`📊 Analyse de ${monsters.length} monstres...\n`);

  // Grouper par nom
  const nameGroups = new Map<string, number>();
  monsters.forEach(monster => {
    nameGroups.set(monster.name, (nameGroups.get(monster.name) || 0) + 1);
  });

  // Filtrer uniquement count >= 3 et transformer en tableau
  const duplicateNames = Array.from(nameGroups.entries())
    .filter(([_, count]) => count >= 3)
    .map(([name, count]) => ({ name, count }));

  console.log(`🎯 ${duplicateNames.length} noms en doublon (count >= 3) trouvés`);

  // Écrire le fichier JSON
  const outPath = path.join(process.cwd(), "data", "monsters_duplicate_names.json");
  fs.writeFileSync(outPath, JSON.stringify(duplicateNames, null, 2), "utf-8");

  console.log(`💾 Fichier généré : ${outPath}`);
}

generateDuplicateNames().catch(console.error);