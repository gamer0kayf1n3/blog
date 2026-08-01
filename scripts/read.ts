import db from '../src/lib/db';

const stmt = db.prepare(`
  SELECT * FROM posts LIMIT 10
`)
console.log(stmt.get());