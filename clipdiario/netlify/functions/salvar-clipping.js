// netlify/functions/salvar-clipping.js
// Salva o clipping do dia no Netlify Blobs (storage persistente gratuito)

import { getStore } from "@netlify/blobs";

export const handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, x-admin-key",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Método não permitido" }) };
  }

  // Proteção simples por chave de admin
  const adminKey = event.headers["x-admin-key"];
  if (adminKey !== process.env.ADMIN_KEY) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: "Não autorizado" }) };
  }

  try {
    const body = JSON.parse(event.body);
    const { articles, titulo, edicao } = body;

    if (!articles || articles.length === 0) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Nenhuma notícia selecionada" }) };
    }

    // Chave do dia: YYYY-MM-DD no fuso de Brasília
    const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });

    const store = getStore("clippings");

    // Lê o índice de edições existentes
    let indice = [];
    try {
      const raw = await store.get("indice", { type: "json" });
      if (raw) indice = raw;
    } catch (_) {}

    // Número da edição: incrementa o maior existente
    const numEdicao = edicao || (indice.length > 0 ? Math.max(...indice.map(e => e.numero || 0)) + 1 : 1);

    const clipping = {
      data: hoje,
      numero: numEdicao,
      titulo: titulo || "Clipping Diário",
      criadoEm: new Date().toISOString(),
      articles,
    };

    // Salva o clipping indexado pela data
    await store.setJSON(hoje, clipping);

    // Atualiza o índice (mantém histórico de datas)
    const jaExiste = indice.find(e => e.data === hoje);
    if (!jaExiste) {
      indice.unshift({ data: hoje, numero: numEdicao, titulo: clipping.titulo });
      // Mantém no máximo 90 dias de histórico no índice
      if (indice.length > 90) indice = indice.slice(0, 90);
      await store.setJSON("indice", indice);
    } else {
      // Atualiza o título se mudou
      const idx = indice.findIndex(e => e.data === hoje);
      indice[idx] = { data: hoje, numero: numEdicao, titulo: clipping.titulo };
      await store.setJSON("indice", indice);
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        ok: true,
        data: hoje,
        numero: numEdicao,
        link: `/edicao/${hoje}`,
      }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
