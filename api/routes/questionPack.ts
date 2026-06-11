import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getPackList, getRandomQuestion, getDefaultPack } from "../game/questions";

export const questionPackRouter = createRouter({
  list: publicQuery
    .input(z.object({ playerPoints: z.number().default(0) }))
    .query(({ input }) => {
      return getPackList(input.playerPoints);
    }),

  getRandomPair: publicQuery
    .input(z.object({ packId: z.number() }))
    .query(({ input }) => {
      return getRandomQuestion(input.packId);
    }),

  getDefault: publicQuery.query(() => {
    return getDefaultPack();
  }),
});
