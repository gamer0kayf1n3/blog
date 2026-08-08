import type { APIRoute } from 'astro';
import db from "../../lib/db"
import { setViewStateDB } from '../../lib/updates'
import { tokenRoutine } from '../../lib/publicId'
import { getAccumulated } from '../../lib/queries'
function rangeCap(min: number, max: number, value: number) {
    return Math.min(Math.max(min, value), max)
}

const reqTable = new Map<string, number>();
const accumulatedTable = new Map<string, number>();
const scrollTable = new Map<string, number>();

export const POST: APIRoute = async ({ request, cookies }) => {
    try {
        const data = await request.json();
        const { userId } = tokenRoutine(cookies);
        console.log(data)
        if ("article_id" in data && "engaged_seconds" in data && "scroll_state" in data) {
            const article_id = data.article_id;
            const key = `${userId}::${article_id}`;
            const lastReq = reqTable.get(key);

            if (!lastReq) {
                reqTable.set(key, Date.now());
                const prevTotal = await getAccumulated(accumulatedTable, key, userId, article_id) ?? 0;
                const safeTime = rangeCap(0, data.engaged_seconds, data.engaged_seconds); // trust the client's own first-interval value, capped
                const newTotal = prevTotal + safeTime;
                accumulatedTable.set(key, newTotal);
                setViewStateDB(userId, article_id, newTotal, data.scroll_state);
                return new Response(JSON.stringify({ userId, safeTime, total: newTotal }));
            }

            const safeTime = Math.min(60000, rangeCap(0, Date.now() - lastReq + 500, data?.engaged_seconds));

            const prevTotal = await getAccumulated(accumulatedTable, key, userId, article_id) ?? 0;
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
        return new Response("Ensure that view data is valid.")
        throw e
    }
};