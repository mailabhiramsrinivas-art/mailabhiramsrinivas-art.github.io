/* Encrypts the films on /this-is-me/.

     node tools/lock.mjs          private/ → src/assets/locked/
     node tools/lock.mjs check    proves the published bundle opens, and matches private/

   The site is static and its repository is public, so a password box alone
   would hide nothing. Instead the films, their songs and their descriptions
   live in private/, which git ignores, and only encrypted copies are
   published. src/assets/js/locked.js turns the password back into the films.

   One random key encrypts every file (AES-256-GCM). That key is itself
   encrypted once per password in private/passwords.txt, under a key stretched
   from the password (PBKDF2, 600,000 rounds). It is only as strong as the
   password: something guessable can be guessed.

   private/ is not in git, so it needs its own backup. */
import { createCipheriv, createDecipheriv, createHash, pbkdf2Sync, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, ".."), from = join(root, "private"), to = join(root, "src/assets/locked");
const ROUNDS = 600000;

const FILMS = [
  { id: "this-is-me", title: "This is me", note: "3 min 9 s. Cubes, monsoons, one question, and a sword fight.", audio: "1", scripts: ["film-pen", "film-scenes", "film-duel", "film-games"] },
  { id: "cooked-by-ann", title: "Cooked by Ann", note: "3 min 32 s. A meeting, a kitchen, and two circles.", audio: "2", scripts: ["film-pen", "ann-office", "ann-kitchen", "ann-links"] },
];
const AUDIO = { 1: "tour.m4a", 2: "cooked-film.m4a" };

const tidy = (s) => s.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase(); /* locked.js does the same */
const sha = (b) => createHash("sha256").update(b).digest("hex");
const film = (f) => readFileSync(join(from, "films", f), "utf8");

function seal(key, name, data) { /* iv · ciphertext · tag, bound to its own name */
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key, iv).setAAD(Buffer.from(name));
  return Buffer.concat([iv, c.update(data), c.final(), c.getAuthTag()]);
}
function open(key, name, b) {
  const d = createDecipheriv("aes-256-gcm", key, b.subarray(0, 12)).setAAD(Buffer.from(name)).setAuthTag(b.subarray(-16));
  return Buffer.concat([d.update(b.subarray(12, -16)), d.final()]);
}

function contents() {
  const js = {}, films = FILMS.map((f) => { f.scripts.forEach((s) => (js[s] = film(s + ".js"))); return { ...f, html: film(f.id + ".html") }; });
  const out = { 0: Buffer.from(JSON.stringify({ films, js, player: film("film.js") })) };
  for (const n in AUDIO) out[n] = readFileSync(join(from, "audio", AUDIO[n]));
  return out;
}
const passwords = () => [...new Set(readFileSync(join(from, "passwords.txt"), "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("#")).map(tidy))];

if (process.argv[2] === "check") {
  const lock = JSON.parse(readFileSync(join(to, "lock.json"))), want = contents();
  for (const [i, p] of passwords().entries()) {
    const kek = pbkdf2Sync(p, Buffer.from(lock.salt, "base64"), lock.rounds, 32, "sha256");
    const key = lock.keys.map((k) => { try { return open(kek, "key", Buffer.from(k, "base64")); } catch { return null; } }).find(Boolean);
    if (!key) throw new Error(`password ${i + 1} does not open the published bundle; run the lock again`);
    for (const n in want) if (!open(key, n, readFileSync(join(to, n + ".bin"))).equals(want[n])) throw new Error(`${n}.bin is out of date; run the lock again`);
  }
  console.log(`ok: ${passwords().length} passwords open all ${Object.keys(want).length} files, and they match private/`);
} else {
  const ps = passwords(); if (!ps.length) throw new Error("private/passwords.txt has no passwords in it");
  /* unchanged files keep their old ciphertext, so git does not grow by a song
     at every edit; changing the passwords changes the key, and then everything */
  const memo = join(from, "key.json"), old = existsSync(memo) ? JSON.parse(readFileSync(memo)) : {}, who = sha(JSON.stringify(ps)), same = old.who === who && existsSync(join(to, "lock.json"));
  const key = same ? Buffer.from(old.key, "base64") : randomBytes(32), files = {}, data = contents();
  mkdirSync(to, { recursive: true });
  for (const n in data) { files[n] = sha(data[n]); const p = join(to, n + ".bin"); if (same && old.files[n] === files[n] && existsSync(p)) continue; writeFileSync(p, seal(key, n, data[n])); console.log(`locked ${n}.bin (${Math.round(data[n].length / 1024)} KB)`); }
  for (const f of readdirSync(to)) if (/\.bin$/.test(f) && !(f.slice(0, -4) in data)) rmSync(join(to, f));
  if (!same) { const salt = randomBytes(16); writeFileSync(join(to, "lock.json"), JSON.stringify({ rounds: ROUNDS, salt: salt.toString("base64"), keys: ps.map((p) => seal(pbkdf2Sync(p, salt, ROUNDS, 32, "sha256"), "key", key).toString("base64")) }) + "\n"); console.log(`new key, ${ps.length} passwords`); }
  writeFileSync(memo, JSON.stringify({ who, key: key.toString("base64"), files }), { mode: 0o600 });
  console.log("done");
}
