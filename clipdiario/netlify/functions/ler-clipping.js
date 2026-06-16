// netlify/functions/ler-clipping.js
// Lê o clipping de uma data (YYYY-MM-DD) ou o mais recente

import { getStore } from "@netlify/blobs";

export const handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json",
    "Cache-Control": "public, max-age=300", // cache 5 min
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers };
  }

  const { data } = event.queryStringParameters || {};

  try {
    const store = getStore("clippings");

    // Se não veio data, pega o mais recente do índice
    let chave = data;
    if (!chave) {
      const indice = await store.get("indice", { type: "json" });
      if (!indice || indice.length === 0) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: "Nenhum clipping publicado ainda." }),
        };
      }
      chave = indice[0].data;
    }

    const clipping = await store.get(chave, { type: "json" });

    if (!clipping) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: `Sem clipping para a data ${chave}.` }),
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(clipping),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
