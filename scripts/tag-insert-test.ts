// insert-test.ts
import { randomUUID } from 'crypto'
import db from '../src/lib/db.ts'

const id = randomUUID()
const now = new Date().toISOString()

const stmt = db.prepare(`
  INSERT INTO posts (id, slug, title, content, author, description, image, created_at, updated_at)
  VALUES (@id, @slug, @title, @content, @author, @description, @image, @created_at, @updated_at)
`)

stmt.run({
  id,
  slug: 'hello-world13',
  title: 'Hello World',
  content: `This is a **test post** to make sure everything is wired up correctly.

- markdown list item
- another item

Check out this embed:

<iframe width="560" height="315" src="https://www.youtube.com/embed/dQw4w9WgXcQ" frameborder="0" allowfullscreen></iframe>
`,
  author: 'Test Author',
  description: 'A test post for local dev',
  image: null,
  created_at: now,
  updated_at: now,
})

console.log(`Inserted post with slug "hello-world" (id: ${id})`)