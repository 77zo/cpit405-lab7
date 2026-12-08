const site = 'https://77zo.github.io';
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = { 'Access-Control-Allow-Origin': site };
    if (request.method !== 'GET' || url.pathname !== '/search') {
      return new Response('Not found', { status: 404, headers });
    }
    const query = (url.searchParams.get('query') || '').trim();
    if (!query || query.length > 200) {
      return Response.json({ error: 'Enter a search term of up to 200 characters.' }, { status: 400, headers });
    }
    const target = new URL('https://api.unsplash.com/search/photos');
    target.searchParams.set('query', query);
    const reply = await fetch(target, { headers: { Authorization: 'Client-ID ' + env.UNSPLASH_ACCESS_KEY } });
    if (!reply.ok) return Response.json({ error: 'Photo search unavailable.' }, { status: reply.status, headers });
    const { results } = await reply.json();
    return Response.json({ results }, { headers: { ...headers, 'Cache-Control': 'public, max-age=60' } });
  }
};
