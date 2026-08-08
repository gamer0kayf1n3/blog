import db, { type Posts, type PostMetrics, type TopPost } from './db' // adjust path as needed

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

export function getLatestPostMetrics(limit: number = 10, offset: number = 0): { posts: Pick<PostMetrics, 'id' | 'slug' | 'title' | 'description' | 'created_at' | 'deleted_at' | 'views' | 'weekviews' | 'monthviews' | 'reading_time'>[] } {
  const rows = db.prepare(`
    SELECT id, slug, title, author, description, image, created_at FROM posts
    WHERE deleted_at IS NULL
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(limit, offset);

  return {
    posts: rows as Pick<PostMetrics, 'id' | 'slug' | 'title' | 'description' | 'created_at' | 'deleted_at' | 'views' | 'weekviews' | 'monthviews' | 'reading_time'>[],
  };
}

export async function getAccumulated(accumulatedTable: Map<string, number>, key: string, userId: string, articleId: string) {
  if (accumulatedTable.has(key)) {
    return accumulatedTable.get(key);
  }
  const stmt = db.prepare('SELECT engaged_seconds FROM reading_sessions WHERE reader_id = ? AND article_id = ?')
  const row = stmt.get(userId, articleId) as { engaged_seconds: number } | undefined;
  const recovered = row?.engaged_seconds ?? 0;
  console.log("cold-loaded accumulation.", recovered)
  accumulatedTable.set(key, recovered);
  return recovered;
}

export function getPostViews(post_id: string): number {
  const stmt = db.prepare(`
    SELECT COUNT(*) as view_count FROM post_views
    WHERE post_id = ?
  `);
  const row = stmt.get(post_id) as { view_count: number } | undefined;
  return row?.view_count ?? 0;
}

export function getSitewideViewsSince(since: string): number {
  const stmt = db.prepare(`
    SELECT COUNT(*) as view_count FROM post_views
    WHERE viewed_at > ?
  `);
  const row = stmt.get(since) as { view_count: number } | undefined;
  return row?.view_count ?? 0;
}

export function getSitewideViews(): number {
  const stmt = db.prepare(`
    SELECT COUNT(*) as view_count FROM post_views
  `);
  const row = stmt.get() as { view_count: number } | undefined;
  return row?.view_count ?? 0;
}

export function getTotalPosts(deleted = false): number {
  const stmt = db.prepare(`
    SELECT COUNT(*) as post_count FROM posts
    WHERE deleted_at IS ${deleted ? 'NOT NULL' : 'NULL'}
  `);
  const row = stmt.get() as { post_count: number } | undefined;
  return row?.post_count ?? 0;
}

export function getTopPosts(limit: number = 10): { posts: Pick<TopPost, 'id' | 'slug' | 'title' | 'author' | 'created_at' | 'view_count' | 'description'>[] } {
  const rows = db.prepare(`
    SELECT 
      p.id,
      p.slug,
      p.title,
      p.author,
      p.created_at,
      p.description,
      COUNT(pv.id) AS view_count
    FROM posts p
    LEFT JOIN post_views pv ON pv.post_id = p.id
    WHERE p.deleted_at IS NULL
    GROUP BY p.id
    ORDER BY view_count DESC
    LIMIT ?;`).all(limit);

    return {
      posts: rows
    }
}