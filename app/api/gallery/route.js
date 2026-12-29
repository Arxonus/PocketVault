import { env } from "cloudflare:workers";
import { unpack, initialize } from "../../access";
import { active, val, priceTimeline, priorQuote, priceLink } from "../../model";
export async function GET() {
  const read = env.DB.prepare("SELECT payload FROM vaults LIMIT 1");
  let row = await read.first();
  if (!row) {
    await initialize();
    row = await read.first();
  }
  const d = await unpack(row.payload);
  const visible = d.items.filter((i) => active(i) && !i.hidden);
  // Public valuations deliberately use only the shared snapshot. Private
  // daily quotes and their timelines never participate in gallery calculations.
  const items = visible.map(({ privateQuote: _private, ...i }) => ({
    name: String(i.name),
    category: i.category,
    platform: i.platform,
    brand: i.brand,
    franchise: i.franchise,
    region: i.region,
    completeness: i.completeness,
    cover: /^\/covers\/[0-9]+\.jpg$/.test(i.cover) ? i.cover : null,
    value: val(i),
    priceDate: i.priceDate,
    timeline: priceTimeline(i),
    previous: priorQuote(i),
    priceLink: priceLink(i.productId),
  }));
  return Response.json(
    { items },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
