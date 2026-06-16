// netlify/functions/listar-edicoes.js
// Retorna o índice de todas as edições publicadas

import { getStore } from "@netlify/blobs";

export const handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json",
    "Cache-Control": "public, max-age=60",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers };
  }

  try {
    const store = getStore("clippings");
    const indice = await store.get("indice", { type: "json" });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(indice || []),
    };
  } catch (err) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify([]),
    };
  }
};
