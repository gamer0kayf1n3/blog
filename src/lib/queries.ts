import db, { type Posts } from './db' // adjust path as needed

let slugMatcher = /^(?:([A-Za-z0-9]+(?:-[A-Za-z0-9]+)*)-)?([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/

export function getIdFromQuery(query: string | undefined): string | undefined {
  if (!query) return undefined
  const match = slugMatcher.exec(query) as RegExpExecArray | null;
  if (match) {
    return match[2];
  }
}

export function getPostById(id: string | undefined): Posts | undefined {
  if (!id) return undefined
  const stmt = db.prepare(`
    SELECT * FROM posts
    WHERE id = ? AND deleted_at IS NULL
    LIMIT 1
  `)
  return stmt.get(id) as Posts | undefined
}

export function getLatestPosts(limit: number = 10, offset: number = 0): { posts: Pick<Posts, 'id' | 'slug' | 'title' | 'author' | 'description' | 'image' | 'created_at'>[] } {
  const rows = db.prepare(`
    SELECT id, slug, title, author, description, image, created_at FROM posts
    WHERE deleted_at IS NULL
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(limit, offset);

  return {
    posts: rows as Pick<Posts, 'id' | 'slug' | 'title' | 'author' | 'description' | 'image' | 'created_at'>[],
  };
}