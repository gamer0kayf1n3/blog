// insert-test.ts
import { randomUUID } from 'crypto'
import db from './src/lib/db.ts'

const id = randomUUID()
const now = new Date().toISOString()

const stmt = db.prepare(`
  INSERT INTO tags (id, name, created_at)
  VALUES (@id, @name, @created_at)
`)
var name = "hello-world"
stmt.run({
  id,
  name,
  created_at: now,
})

console.log(`Inserted tag ${name}`)