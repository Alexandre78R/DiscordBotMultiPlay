// import { PrismaClient, Prisma } from "@prisma/client";
import { PrismaClient, Prisma } from "../generated/prisma";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

type RawMonster = {
  id: number;
  name: string;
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
function mapMonster(m: RawMonster): Prisma.MonsterCreateManyInput {
  return {
    externalId: m.id,
    name: m.name ?? "",
    element: m.element ?? "Unknown",
    stars: m.stars ?? 1,
    type: m.type ?? "Unknown",

    awakened: m.awakened ?? false,
    awakenBonus: m.awaken_bonus || null,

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

async function main() {
  console.log("🚀 Import / update monsters\n");

  const filePath = path.join(process.cwd(), "data", "swarfarm_monsters_simple.json");
  if (!fs.existsSync(filePath)) {
    console.error("❌ JSON file not found:", filePath);
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, "utf-8");
  const monsters: RawMonster[] = JSON.parse(raw);
  console.log(`📦 ${monsters.length} monsters loaded`);

  const BATCH = 500;

  for (let i = 0; i < monsters.length; i += BATCH) {
    const slice = monsters.slice(i, i + BATCH).map(mapMonster);

    // ⚡ createMany avec skipDuplicates = ignore ceux déjà présents
    await prisma.monster.createMany({
      data: slice,
      skipDuplicates: true,
    });

    console.log(`✅ Batch ${i / BATCH + 1} → ${Math.min(i + BATCH, monsters.length)}`);
  }

  const total = await prisma.monster.count();
  console.log(`\n🎉 Import terminé. Total en base: ${total}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());