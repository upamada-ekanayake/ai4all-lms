import fs from "node:fs";
import path from "node:path";
import type { DB } from "./types";
import { seedDatabase } from "./seed";
import { migrateCoverage } from "./watch";

const DATA_DIR = process.env.AI4ALL_DATA_DIR || path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function getDb(): DB {
  ensureDir();
  if (!fs.existsSync(DB_FILE)) {
    const seeded = seedDatabase();
    writeDb(seeded);
    return seeded;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const db = JSON.parse(raw) as DB;
    // Records created before interval tracking stay readable and verifiable.
    for (const track of db.progress) {
      for (const [lessonId, entry] of Object.entries(track.lessons)) {
        track.lessons[lessonId] = migrateCoverage(entry);
      }
    }
    return db;
  } catch {
    const seeded = seedDatabase();
    writeDb(seeded);
    return seeded;
  }
}

export function writeDb(db: DB): void {
  ensureDir();
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DB_FILE);
}

/** Read, change and persist the database in one synchronous step. */
export function updateDb<T>(fn: (db: DB) => T): T {
  const db = getDb();
  const result = fn(db);
  writeDb(db);
  return result;
}

export function resetDb(): DB {
  ensureDir();
  if (fs.existsSync(DB_FILE)) fs.rmSync(DB_FILE);
  const seeded = seedDatabase();
  writeDb(seeded);
  return seeded;
}
