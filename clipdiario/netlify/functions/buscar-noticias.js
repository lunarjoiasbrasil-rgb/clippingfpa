// netlify/functions/buscar-noticias.js
// Busca notícias da GNews API filtrando por fonte e/ou keyword

export const handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers };
  }

  const { source, q } = event.queryStringParameters || {};
  const GNEWS_TOKEN = process.env.GNEWS_API_KEY;

  if (!GNEWS_TOKEN) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "GNEWS_API_KEY não configurada nas variáveis de ambiente do Netlify." }),
    };
  }

  try {
    // Monta a query: filtra por domínio da fonte e keyword opcional
    let queryParts = [];
    if (q && q.trim()) queryParts.push(encodeURIComponent(q.trim()));

    const params = new URLSearchParams({
      lang: "pt",
      country: "br",
      max: "10",
      token: GNEWS_TOKEN,
    });

    // GNews suporta filtro de domínio via parâmetro "from"
    if (source) params.set("from", source);
    if (queryParts.length > 0) params.set("q", queryParts[0]);

    // Endpoint: top-headlines (sem keyword) ou search (com keyword)
    const endpoint = queryParts.length > 0
      ? `https://gnews.io/api/v4/search?${params}`
      : `https://gnews.io/api/v4/top-headlines?${params}`;

    const res = await fetch(endpoint);
    const data = await res.json();

    if (!res.ok) {
      return {
        statusCode: res.status,
        headers,
        body: JSON.stringify({ error: data.errors || "Erro na GNews API" }),
      };
    }

    // Normaliza os artigos para o formato do clipping
    const articles = (data.articles || []).map((a, i) => ({
      id: `${Date.now()}-${i}`,
      title: a.title,
      description: a.description || "",
      url: a.url,
      image: a.image || null,
      source: a.source?.name || source || "Desconhecido",
      publishedAt: a.publishedAt,
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ articles, totalArticles: data.totalArticles }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
