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
