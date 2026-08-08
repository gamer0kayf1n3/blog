import type { AstroCookies } from 'astro';
import { randomUUID, createHmac } from 'crypto'

export function issueUserId() {
    const id = randomUUID();
    const signature = createHmac('sha256', import.meta.env.PUBLIC_SECRET).update(id).digest('hex');
    return { generatedId: id, token: `${id}.${signature}` };
}

export function verifyUserId(token: string | undefined) {
    if (token !== undefined) {
        const [id, signature] = token.split('.');
        const expected = createHmac('sha256', import.meta.env.PUBLIC_SECRET).update(id).digest('hex');
        if (signature !== expected) return null;
        return id;
    }
    return undefined;
}

export function setUserIdCookie(cookies: AstroCookies, token: string) {
    cookies.set('user_session', token, {
        path: '/',
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 365
    });
}

export function tokenRoutine(cookies: AstroCookies) {
    const existingToken = cookies.get('user_session')?.value

    var userId = verifyUserId(existingToken);
    if (!userId) {
        var { generatedId, token } = issueUserId();
        userId = generatedId
        setUserIdCookie(cookies, token);
    }
    return { userId };
}