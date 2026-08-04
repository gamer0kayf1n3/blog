import type { APIRoute } from 'astro';
import { randomUUID, createHmac } from 'crypto'
import db from "../../lib/db"
import { number } from 'astro:schema';

function issueUserId() {
    const id = randomUUID();
    const signature = createHmac('sha256', import.meta.env.PUBLIC_SECRET).update(id).digest('hex');
    return { generatedId: id, token: `${id}.${signature}` };
}

function verifyUserId(token: string | undefined) {
    if (token !== undefined) {
        const [id, signature] = token.split('.');
        const expected = createHmac('sha256', import.meta.env.PUBLIC_SECRET).update(id).digest('hex');
        if (signature !== expected) return null;
        return id;
    }
    return undefined;
}

function setViewStateDB(user_id: string, post_id: string, seconds: number, scroll_state: number) {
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

function rangeCap(min: number, max: number, value: number) {
    return Math.min(Math.max(min, value), max)
}

const reqTable = new Map<string, number>();
const accumulatedTable = new Map<string, number>();
const scrollTable = new Map<string, number>();

async function getAccumulated(key: string, userId: string, articleId: string) {
    if (accumulatedTable.has(key)) {
        return accumulatedTable.get(key);
    }
    const stmt = db.prepare('SELECT engaged_seconds FROM reading_sessions WHERE reader_id = ? AND article_id = ?')
    const row = await stmt.run([userId, articleId])
    const recovered = row?.engaged_seconds ?? 0;
    console.log("cold-loaded accumulation.", recovered)
    accumulatedTable.set(key, recovered);
    return recovered;
}

export const POST: APIRoute = async ({ request, cookies }) => {
    try {
        const data = await request.json();
        const existingToken = cookies.get('user_session')?.value

        var userId = verifyUserId(existingToken);
        if (!userId) {
            var { generatedId, token } = issueUserId();
            userId = generatedId
            cookies.set('user_session', token, {
                path: '/',                 // Available across the entire site
                httpOnly: true,            // Prevents client-side JS access (protects against XSS)
                secure: true,              // Only sent over HTTPS connections
                sameSite: 'lax',           // Provides standard CSRF protection
                maxAge: 60 * 60 * 24 * 7,  // Session lifespan (e.g., 1 week in seconds)
            });
        }
        console.log(data)
        if ("article_id" in data && "engaged_seconds" in data && "scroll_state" in data) {
            const article_id = data.article_id;
            const key = `${userId}::${article_id}`;
            const lastReq = reqTable.get(key);

            if (!lastReq) {
                reqTable.set(key, Date.now());
                return new Response(JSON.stringify(data));
            }

            const safeTime = Math.min(60000, rangeCap(0, Date.now() - lastReq + 500, data?.engaged_seconds));

            const prevTotal = await getAccumulated(key, userId, article_id) ?? 0;
            const newTotal = prevTotal + safeTime;
            accumulatedTable.set(key, newTotal);

            const prevScroll = scrollTable.get(key) ?? 0;
            scrollTable.set(key, Math.max(prevScroll, data.scroll_state));

            setViewStateDB(userId, article_id, newTotal, data.scroll_state)
            reqTable.set(key, Date.now());

            return new Response(JSON.stringify({ userId, safeTime, total: newTotal }));
        } else {
            return new Response("A field is missing.");
        }
    }
    catch (e) {
        throw e
        return new Response("Ensure that view data is valid.")
    }
};