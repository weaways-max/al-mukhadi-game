import { createRouter, publicQuery } from "./middleware";
import { questionPackRouter } from "./routes/questionPack";
import { playerStatsRouter } from "./routes/playerStats";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  questionPack: questionPackRouter,
  playerStats: playerStatsRouter,
});

export type AppRouter = typeof appRouter;
