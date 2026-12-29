import { sqliteTable, text, integer, blob } from "drizzle-orm/sqlite-core";
export const vaults = sqliteTable("vaults", {
  owner: text("owner").primaryKey(),
  rev: integer("rev").notNull(),
  payload: blob("payload", { mode: "buffer" }).notNull(),
  updated: text("updated").notNull(),
});

// The public catalogue reads exclusively from the original vaults table.
export const memberVaults = sqliteTable("member_vaults", {
  owner: text("owner").primaryKey(),
  rev: integer("rev").notNull(),
  payload: blob("payload", { mode: "buffer" }).notNull(),
  updated: text("updated").notNull(),
});

// Independent daily lease. Holds only attempt times, never raw offers or credentials.
export const dailyPriceJob = sqliteTable("daily_price_job", {
  slot: integer("slot").primaryKey(),
  day: text("day").notNull(),
  attempted: integer("attempted").notNull(),
  status: text("status").notNull(),
});
