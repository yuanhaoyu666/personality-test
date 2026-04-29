import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const body = await req.json();

    const validTypes = ["A", "B", "C", "D"];
    if (!validTypes.includes(body.primaryType)) {
      return new Response(JSON.stringify({ error: "Invalid primaryType" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const scores = body.scores || {};
    const totalScore = Object.values(scores).reduce(
      (a, b) => a + Number(b),
      0
    );
    if (totalScore !== 10) {
      return new Response(JSON.stringify({ error: "Invalid scores" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const store = getStore("results");
    const timestamp = new Date().toISOString();
    const id = crypto.randomUUID();
    const key = `result:${timestamp}:${id}`;

    await store.set(key, JSON.stringify({
      nickname: (body.nickname || '').slice(0, 20),
      primaryType: body.primaryType,
      secondaryType: body.secondaryType,
      scores: body.scores,
      percentages: body.percentages,
      answers: body.answers,
      timestamp: timestamp,
    }));

    return new Response(JSON.stringify({ success: true }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Invalid request body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const config = {
  path: "/api/submit-result",
};
