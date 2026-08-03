import db from "./db"
import bcrypt from 'bcrypt';
import type { AstroCookies } from 'astro';
import { sign } from './signedCookie';

export default async function auth(
    cookies: AstroCookies,
    username: string | null,
    password: string | null
) {
    if (!username || !password) {
        return { result: false, reason: "Empty username or password" };
    }

    const stmt = db.prepare(`
        SELECT password_hash FROM admin
        WHERE id = 1
        LIMIT 1
    `);
    const res = stmt.get() as { password_hash: string } | undefined;

    if (!res) return { result: false, reason: "Invalid username or password" };

    const valid = await bcrypt.compare(password, res.password_hash);
    if (!valid) return { result: false, reason: "Invalid username or password" };

    cookies.set('auth', sign('true'), {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 1 week
    });

    return { result: true, reason: null };
}