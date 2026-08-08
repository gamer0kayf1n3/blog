import { randomUUID } from 'crypto';
import db, { type Posts, type PostMetrics } from './db' // adjust path as needed

export function setViewStateDB(user_id: string, post_id: string, seconds: number, scroll_state: number) {
    const stmt = db.prepare(`
        INSERT INTO reading_sessions (reader_id, article_id, engaged_seconds, scroll_state)
        VALUES (@reader_id, @article_id, @engaged_seconds, @scroll_state)
        ON CONFLICT(reader_id, article_id) DO UPDATE SET
        engaged_seconds = excluded.engaged_seconds,
        scroll_state = excluded.scroll_state,
        viewed_at = datetime('now')
    `);

    stmt.run(
        {
            reader_id: user_id,
            article_id: post_id,
            engaged_seconds: seconds,
            scroll_state: scroll_state
        }
    )

}


export function setViewedDB(
  session_id: string,
  post_id: string,
  source: string = 'unknown',
  medium: string = 'unknown',
  campaign: string = 'unknown'
) {
    const existing = db.prepare(`
        SELECT 1 FROM post_views
        WHERE post_id = ? AND session_id = ? AND source = ?
          AND viewed_at > datetime('now', '-1 day')
        LIMIT 1
    `).get(post_id, session_id, source);

    if (!existing) {
        db.prepare(`
            INSERT INTO post_views (id, session_id, post_id, source, medium, campaign)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(randomUUID(), session_id, post_id, source, medium, campaign);
    }
}