import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const dailyAnalytics = sqliteTable("daily_analytics", {
  day: text("day").notNull(),
  page: text("page").notNull(),
  event: text("event").notNull(),
  count: integer("count").notNull().default(1),
}, (table) => [primaryKey({ columns: [table.day, table.page, table.event] })]);
