import { PrismaClient, Prisma } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

type RawMonster = {
  id: number;
  name: string;
  original_name?: string;
  element: string;
  stars: number;
  type: string;
  awaken_bonus?: string;
  awakened?: boolean;
  stats?: {
    hp?: number;
    attack?: number;
    defense?: number;
    speed?: number;
    crit_rate?: number;
    crit_damage?: number;
    resistance?: number;
    accuracy?: number;
  };
  image?: string;
};

// Mapping safe
function mapMonster(m: RawMonster): Prisma.MonsterCreateInput {
  return {
    externalId: m.id,
    name: m.name ?? "",
    element: m.element ?? "Unknown",
    stars: m.stars ?? 1,
    type: m.type ?? "Unknown",

    awakened: m.awakened ?? false,
    awakenBonus: m.awaken_bonus || "",

    baseHp: m.stats?.hp ?? 0,
    baseAttack: m.stats?.attack ?? 0,
    baseDefense: m.stats?.defense ?? 0,
    speed: m.stats?.speed ?? 0,
    critRate: m.stats?.crit_rate ?? 0,
    critDamage: m.stats?.crit_damage ?? 0,
    resistance: m.stats?.resistance ?? 0,
    accuracy: m.stats?.accuracy ?? 0,

    image: m.image ?? "",
  };
}

async function clearDatabase() {
  console.log("🗑️  Suppression de tous les monstres...");
  
  // Supprimer toutes les relations Teams d'abord (si nécessaire)
  // await prisma.team.deleteMany({});
  
  // Supprimer tous les monstres
  const deleted = await prisma.monster.deleteMany({});
  console.log(`✅ ${deleted.count} monstres supprimés`);
  
  // Reset de l'auto-increment (spécifique à la base de données)
  // Pour PostgreSQL
  try {
    await prisma.$executeRawUnsafe(`ALTER SEQUENCE "Monster_id_seq" RESTART WITH 1;`);
    console.log("✅ Séquence ID réinitialisée");
  } catch (error) {
    // Pour SQLite (pas de séquence à reset)
    // Pour MySQL
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE Monster AUTO_INCREMENT = 1;`);
      console.log("✅ Auto-increment réinitialisé");
    } catch (e) {
      console.log("ℹ️  Reset d'ID non nécessaire pour cette base de données");
    }
  }
}

async function importMonsters() {
  console.log("\n📥 Import des monstres...");

  const filePath = path.join(process.cwd(), "data", "swarfarm_monsters_simple.json");
  if (!fs.existsSync(filePath)) {
    console.error("❌ JSON file not found:", filePath);
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, "utf-8");
  const monsters: RawMonster[] = JSON.parse(raw);
  console.log(`📦 ${monsters.length} monstres à importer`);

  let imported = 0;
  let errors = 0;

  // Import un par un pour avoir un meilleur contrôle
  for (let i = 0; i < monsters.length; i++) {
    try {
      const monsterData = mapMonster(monsters[i]);
      await prisma.monster.create({
        data: monsterData
      });
      imported++;

      // Afficher la progression tous les 100 monstres
      if ((i + 1) % 100 === 0) {
        console.log(`⏳ ${i + 1}/${monsters.length} monstres importés...`);
      }
    } catch (error: any) {
      errors++;
      if (errors <= 5) {
        console.error(`❌ Erreur pour ${monsters[i].name}:`, error.message);
      }
    }
  }

  console.log(`\n✅ Import terminé:`);
  console.log(`  - Importés: ${imported}`);
  console.log(`  - Erreurs: ${errors}`);
  
  return imported;
}

async function showStats() {
  console.log("\n📊 Statistiques de la base:");
  
  const total = await prisma.monster.count();
  console.log(`  Total: ${total} monstres`);

  // Par élément
  const byElement = await prisma.$queryRaw<Array<{ element: string; count: bigint }>>`
    SELECT element, COUNT(*) as count
    FROM Monster
    GROUP BY element
    ORDER BY count DESC
  `;

  console.log("\n  Par élément:");
  byElement.forEach(item => {
    console.log(`    ${item.element.padEnd(10)}: ${Number(item.count)}`);
  });

  // Par étoiles
  const byStars = await prisma.$queryRaw<Array<{ stars: number; count: bigint }>>`
    SELECT stars, COUNT(*) as count
    FROM Monster
    GROUP BY stars
    ORDER BY stars DESC
  `;

  console.log("\n  Par étoiles:");
  byStars.forEach(item => {
    console.log(`    ${"★".repeat(item.stars)} (${item.stars}★): ${Number(item.count)}`);
  });

  // Quelques exemples
  console.log("\n  Exemples:");
  const samples = await prisma.monster.findMany({
    take: 5,
    orderBy: { id: 'asc' }
  });

  samples.forEach(m => {
    console.log(`    - ID ${m.id}: ${m.name} (${m.element}) ★${m.stars}`);
  });
}

async function main() {
  console.log("🚀 Réinitialisation et import des monstres\n");
  console.log("=".repeat(60));

  try {
    // Étape 1: Vider la base
    await clearDatabase();

    // Étape 2: Importer les monstres
    const imported = await importMonsters();

    // Étape 3: Afficher les stats
    await showStats();

    console.log("\n" + "=".repeat(60));
    console.log("🎉 Terminé avec succès !");
    console.log("=".repeat(60));

  } catch (error) {
    console.error("\n❌ Erreur fatale:", error);
    throw error;
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());