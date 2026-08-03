import crypto from 'node:crypto';

const SECRET = import.meta.env.SESSION_SECRET;

if (!SECRET) {
    throw new Error('SESSION_SECRET env var is not set');
}

export function sign(value: string): string {
    const hmac = crypto.createHmac('sha256', SECRET).update(value).digest('hex');
    return `${value}.${hmac}`;
}

export function verify(signed: string | undefined): boolean {
    if (!signed) return false;  

    const dotIndex = signed.lastIndexOf('.');
    if (dotIndex === -1) return false;

    const value = signed.slice(0, dotIndex);
    const hmac = signed.slice(dotIndex + 1);

    const expected = crypto.createHmac('sha256', SECRET).update(value).digest('hex');

    const a = Buffer.from(hmac);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;

    return crypto.timingSafeEqual(a, b) && value === 'true';
}