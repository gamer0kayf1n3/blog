// insert-test.ts
import db from '../src/lib/db.ts'
import bcrypt from "bcrypt"
import promptSync from "prompt-sync";
import assert from 'node:assert/strict';

const prompt = promptSync();

const now = new Date().toISOString()

const stmt = db.prepare(`
    INSERT INTO admin (id, password_hash, updated_at)
    VALUES (1, @password_hash, @updated_at)
    ON CONFLICT(id) DO UPDATE SET
        password_hash = excluded.password_hash,
        updated_at = excluded.updated_at
`);

const password = prompt('Enter password for the database: ', { echo: '*' })
const password2 = prompt('Enter password for the database again: ', { echo: '*' })

try {assert.equal(password, password2)}
catch(e) {console.error("Password mismatch; aborting"); process.exit(1)}

const hashedPassword = await bcrypt.hash(password, 12);
stmt.run({
  id: 1,
  password_hash: hashedPassword,
  updated_at: now
})