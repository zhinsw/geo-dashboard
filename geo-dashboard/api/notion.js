const NOTION_TOKEN = process.env.NOTION_TOKEN;
const DATABASE_ID = process.env.NOTION_DATABASE_ID;
const NOTION_API = "https://api.notion.com/v1";

const headers = {
  "Authorization": `Bearer ${NOTION_TOKEN}`,
  "Content-Type": "application/json",
  "Notion-Version": "2022-06-28",
};

async function getAll() {
  const res = await fetch(`${NOTION_API}/databases/${DATABASE_ID}/query`, {
    method: "POST",
    headers,
    body: JSON.stringify({ page_size: 100 }),
  });
  const data = await res.json();
  return data.results.map(page => ({
    pageId: page.id,
    itemId: page.properties.ItemId?.number ?? null,
    checked: page.properties.Checked?.checkbox ?? false,
    status: page.properties.Status?.select?.name ?? "미시작",
    teams: page.properties.Teams?.multi_select?.map(t => t.name) ?? [],
    startDate: page.properties.StartDate?.date?.start ?? "",
    endDate: page.properties.EndDate?.date?.start ?? "",
    memo: page.properties.Memo?.rich_text?.[0]?.text?.content ?? "",
    todos: (() => {
      try {
        return JSON.parse(page.properties.Todos?.rich_text?.[0]?.text?.content ?? "[]");
      } catch { return []; }
    })(),
  }));
}

async function upsert(itemId, payload) {
  // Check if page exists
  const res = await fetch(`${NOTION_API}/databases/${DATABASE_ID}/query`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      filter: { property: "ItemId", number: { equals: itemId } },
    }),
  });
  const data = await res.json();
  const existing = data.results?.[0];

  const props = {
    ItemId: { number: itemId },
    Checked: { checkbox: payload.checked ?? false },
    Status: { select: { name: payload.status ?? "미시작" } },
    Teams: { multi_select: (payload.teams ?? []).map(t => ({ name: t })) },
    Memo: { rich_text: [{ text: { content: (payload.memo ?? "").slice(0, 2000) } }] },
    Todos: { rich_text: [{ text: { content: JSON.stringify(payload.todos ?? []).slice(0, 2000) } }] },
  };

  if (payload.startDate) {
    props.StartDate = { date: { start: payload.startDate } };
  } else {
    props.StartDate = { date: null };
  }

  if (payload.endDate) {
    props.EndDate = { date: { start: payload.endDate } };
  } else {
    props.EndDate = { date: null };
  }

  if (existing) {
    await fetch(`${NOTION_API}/pages/${existing.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ properties: props }),
    });
    return { pageId: existing.id };
  } else {
    const createRes = await fetch(`${NOTION_API}/pages`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        parent: { database_id: DATABASE_ID },
        properties: { Name: { title: [{ text: { content: `Item ${itemId}` } }] }, ...props },
      }),
    });
    const created = await createRes.json();
    return { pageId: created.id };
  }
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    if (req.method === "GET") {
      const rows = await getAll();
      return res.status(200).json(rows);
    }

    if (req.method === "POST") {
      const { itemId, ...payload } = req.body;
      const result = await upsert(itemId, payload);
      return res.status(200).json(result);
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
