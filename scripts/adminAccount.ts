import bcrypt from 'bcrypt';
import db from '../src/lib/db';

const password = process.argv[2];
if (!password) throw new Error('Usage: set-admin-password.ts <password>');

const hash = await bcrypt.hash(password, 10);

db.prepare(`
  INSERT INTO admin (id, password_hash) VALUES (1, ?)
  ON CONFLICT(id) DO UPDATE SET password_hash = excluded.password_hash, updated_at = datetime('now')
`).run(hash);

console.log('Admin password set.');