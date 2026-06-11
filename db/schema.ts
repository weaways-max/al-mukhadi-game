import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  int,
  timestamp,
  boolean,
  bigint,
} from "drizzle-orm/mysql-core";

export const questionPacks = mysqlTable("question_packs", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  nameEn: varchar("name_en", { length: 100 }),
  category: varchar("category", { length: 50 }).notNull(),
  difficulty: mysqlEnum("difficulty", ["easy", "medium", "hard", "expert"]).default("easy").notNull(),
  unlockPoints: int("unlock_points").default(0).notNull(),
  isDefault: boolean("is_default").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const questionPairs = mysqlTable("question_pairs", {
  id: serial("id").primaryKey(),
  packId: bigint("pack_id", { mode: "number", unsigned: true }).notNull(),
  mainWord: varchar("main_word", { length: 200 }).notNull(),
  impostorWord: varchar("impostor_word", { length: 200 }).notNull(),
  distractor1: varchar("distractor_1", { length: 200 }),
  distractor2: varchar("distractor_2", { length: 200 }),
  distractor3: varchar("distractor_3", { length: 200 }),
});

export const playerStats = mysqlTable("player_stats", {
  id: serial("id").primaryKey(),
  socketId: varchar("socket_id", { length: 100 }).notNull().unique(),
  playerName: varchar("player_name", { length: 50 }).notNull(),
  totalPoints: int("total_points").default(0).notNull(),
  gamesPlayed: int("games_played").default(0).notNull(),
  gamesWon: int("games_won").default(0).notNull(),
  totalCaught: int("total_caught").default(0).notNull(),
  totalEscaped: int("total_escaped").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const gameHistory = mysqlTable("game_history", {
  id: serial("id").primaryKey(),
  roomCode: varchar("room_code", { length: 10 }).notNull(),
  winnerType: mysqlEnum("winner_type", ["citizens", "impostor"]).notNull(),
  impostorName: varchar("impostor_name", { length: 50 }).notNull(),
  citizensCount: int("citizens_count").notNull(),
  roundCount: int("round_count").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
