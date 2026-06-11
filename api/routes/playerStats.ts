import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { playerStats } from "@db/schema";
import { eq, desc } from "drizzle-orm";

export const playerStatsRouter = createRouter({
  getOrCreate: publicQuery
    .input(z.object({ socketId: z.string(), playerName: z.string() }))
    .query(async ({ input }) => {
      const db = getDb();
      const existing = await db.query.playerStats.findFirst({
        where: eq(playerStats.socketId, input.socketId),
      });
      if (existing) return existing;

      await db.insert(playerStats).values({
        socketId: input.socketId,
        playerName: input.playerName,
      });
      return db.query.playerStats.findFirst({
        where: eq(playerStats.socketId, input.socketId),
      });
    }),

  updateAfterGame: publicQuery
    .input(z.object({
      socketId: z.string(),
      pointsEarned: z.number(),
      won: z.boolean(),
      role: z.enum(["citizen", "impostor"]),
      caught: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const existing = await db.query.playerStats.findFirst({
        where: eq(playerStats.socketId, input.socketId),
      });
      if (!existing) return null;

      const updateData: Record<string, number> = {
        totalPoints: existing.totalPoints + input.pointsEarned,
        gamesPlayed: existing.gamesPlayed + 1,
      };
      if (input.won) {
        updateData.gamesWon = existing.gamesWon + 1;
      }
      if (input.role === "impostor") {
        if (input.caught) {
          updateData.totalCaught = existing.totalCaught + 1;
        } else {
          updateData.totalEscaped = existing.totalEscaped + 1;
        }
      }

      await db.update(playerStats)
        .set(updateData)
        .where(eq(playerStats.socketId, input.socketId));

      return db.query.playerStats.findFirst({
        where: eq(playerStats.socketId, input.socketId),
      });
    }),

  leaderboard: publicQuery
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ input }) => {
      const db = getDb();
      return db.select().from(playerStats)
        .orderBy(desc(playerStats.totalPoints))
        .limit(input.limit);
    }),
});
