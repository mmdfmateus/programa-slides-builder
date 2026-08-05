import { integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const songs = pgTable("songs", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  sourceNumber: integer("source_number"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const lyricChunks = pgTable("lyric_chunks", {
  id: text("id").primaryKey(),
  songId: text("song_id")
    .notNull()
    .references(() => songs.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  text: text("text").notNull(),
});

export const programs = pgTable("programs", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sectionTypes = [
  "opening",
  "song",
  "announcements",
  "game",
  "moment",
] as const;

export type SectionType = (typeof sectionTypes)[number];

export type SectionPayload = {
  communityName?: string;
  subtitle?: string;
  songId?: string;
  title?: string;
  label?: string;
};

export const sections = pgTable("sections", {
  id: text("id").primaryKey(),
  programId: text("program_id")
    .notNull()
    .references(() => programs.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  type: text("type").notNull().$type<SectionType>(),
  payload: jsonb("payload").$type<SectionPayload>().notNull().default({}),
});
