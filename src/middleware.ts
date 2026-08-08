import { defineMiddleware } from 'astro:middleware';
import { verify } from './lib/signedCookie';
import { tokenRoutine } from './lib/publicId';

export const onRequest = defineMiddleware((context, next) => {
    const isAuthed = verify(context.cookies.get('auth')?.value);
    if (context.url.pathname.startsWith('/')) {
        const { userId } = tokenRoutine(context.cookies);
    }
    if (context.url.pathname.startsWith('/admin') && !isAuthed) {
        return context.redirect('/login');
    }

    if (context.url.pathname.startsWith('/login') && isAuthed) {
        return context.redirect('/admin/dashboard');
    }

    return next();
});