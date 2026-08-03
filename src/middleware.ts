import { defineMiddleware } from 'astro:middleware';
import { verify } from './lib/signedCookie';

export const onRequest = defineMiddleware((context, next) => {
    console.log('>>> MIDDLEWARE HIT:', context.url.pathname);
    const isAuthed = verify(context.cookies.get('auth')?.value);
    console.log('>>> MIDDLEWARE HIT:', isAuthed);
    if (context.url.pathname.startsWith('/admin') && !isAuthed) {
        return context.redirect('/login');
    }

    return next();
});