import type { APIRoute } from 'astro';
import { experimental_AstroContainer } from "astro/container";

import { getLatestPosts } from "../../lib/queries.ts";
import PostCard from "../../components/PostCard.astro";

const container = await experimental_AstroContainer.create();

export const GET: APIRoute = async ({ request }) => {
    const url = new URL(request.url);
    const offset = Number(url.searchParams.get("offset") ?? 0);
    const limit = 3;
    const { posts: fetched } = getLatestPosts(limit + 1, offset);

    const hasMore = fetched.length > limit;
    const posts = fetched.slice(0, limit);

    let html = "";
    for (const post of posts) {
        console.log("post", post);
        html += await container.renderToString(PostCard, { props: { post } });
    }
    return new Response(html, {
        status: 200,
        headers: {
            "Content-Type": "text/html; charset=utf-8",
            "X-Has-More": hasMore.toString()
        }
    });
};