type Attempt = {count: number, firstAttempt: number, lockedUntil: number | null};

const attempts = new Map<string, Attempt>();

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_MS = 15 * 60 * 1000;

export function isRateLimited(ip: string): boolean {
    const attempt = attempts.get(ip);

    if (!attempt) return false;

    if (attempt.lockedUntil && Date.now() < attempt.lockedUntil) {
        return true;
    }

    if (attempt.lockedUntil && Date.now() >= attempt.lockedUntil) {
        attempts.delete(ip);
        return false;
    }

    return false
}

export function recordAttempt(ip: string): void {
    const attempt = attempts.get(ip);
    const now = Date.now();
    console.log("Hit!", ip, "is now at", attempt?.count ? attempt.count + 1 : 1, "attempts");

    if (!attempt || (now - attempt.firstAttempt > WINDOW_MS)) {
        attempts.set(ip, {count: 1, firstAttempt: now, lockedUntil: null});
        return;
    }
    
    attempt.count += 1;
    if (attempt.count >= MAX_ATTEMPTS) {
        attempt.lockedUntil = now + LOCKOUT_MS;
    }
}

export function recordSuccess(ip: string): void {
    attempts.delete(ip);
    return
}