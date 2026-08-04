// insert-test.ts
import { randomUUID } from 'crypto'
import db from '../src/lib/db.ts'

const id = randomUUID()
const now = new Date().toISOString()

const stmt = db.prepare(`
  INSERT INTO posts (id, slug, title, content, author, description, created_at)
  VALUES (@id, @slug, @title, @content, @author, @description, @created_at)
`)
stmt.run({
  id,
  slug: 'welcome-to-the-f1n3-print',
  title: 'Welcome to The f1n3 Print!',
  content: `### If you're reading this, you've come into the **right place**™!
  
  The f1n3 Print is all about tech stuff and my experiences and thoughts and yaps and stuff about it. 'Ya get what I mean.`,
  author: 'gamer0kayf1n3',
  description: "If you're reading this, you've come into the right place™! Finn talks all about the launch of The f1n3 Print, his all-new blog about his experiences in tech.",
  created_at: now,
})