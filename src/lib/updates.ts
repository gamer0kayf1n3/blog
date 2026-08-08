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


export function setViewedDB(session_id: string, post_id: string) {
    const stmt = db.prepare(`
        INSERT INTO post_views (session_id, post_id)
        VALUES (@session_id, @post_id)
    `);
    stmt.run({ session_id, post_id });
}