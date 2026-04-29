import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  if (req.method !== "GET") {
    return new Response("Method not allowed", { status: 405 });
  }

  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace("Bearer ", "");
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword || token !== adminPassword) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const store = getStore("results");
    const { blobs } = await store.list({ prefix: "result:" });

    const results = [];
    for (const blob of blobs) {
      const raw = await store.get(blob.key);
      if (raw) {
        results.push(JSON.parse(raw));
      }
    }

    results.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    const summary = {
      total: results.length,
      distribution: { A: 0, B: 0, C: 0, D: 0 },
    };
    results.forEach((r) => {
      if (summary.distribution[r.primaryType] !== undefined) {
        summary.distribution[r.primaryType]++;
      }
    });

    return new Response(JSON.stringify({ summary, results }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Failed to fetch results" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const config = {
  path: "/api/get-results",
};
