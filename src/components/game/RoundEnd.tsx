import type { RoomState } from "@contracts/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Users, TrendingUp } from "lucide-react";

interface RoundEndProps {
  roomState: RoomState;
  roundResult: {
    winner: "citizens" | "impostor";
    scores: Record<string, number>;
    roundNumber: number;
    eliminatedPlayerName?: string;
    impostorName?: string;
  } | null;
}

export default function RoundEnd({ roomState, roundResult }: RoundEndProps) {
  const citizensWin = roundResult?.winner === "citizens";
  const impostorPlayer = roomState.players.find(p => p.id === roomState.impostorId);

  // Sort players by score
  const sortedPlayers = [...roomState.players]
    .filter(p => p.isConnected)
    .sort((a, b) => (roundResult?.scores[b.id] || 0) - (roundResult?.scores[a.id] || 0));

  return (
    <div className="max-w-lg mx-auto p-4 animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">
          {citizensWin ? (
            <span className="text-[#27AE60]">فاز اللاعبون!</span>
          ) : (
            <span className="text-[#F39C12]">فاز المُخادِع!</span>
          )}
        </h2>
        <p className="text-[#B0B3C7]">
          الجولة {roomState.currentRound} - المُخادِع كان: <strong className="text-[#E94560]">{impostorPlayer?.name}</strong>
        </p>
      </div>

      {/* Winner announcement */}
      <Card className={`mb-4 ${citizensWin ? "bg-[#27AE60]/20 border-[#27AE60]/40" : "bg-[#F39C12]/20 border-[#F39C12]/40"}`}>
        <CardContent className="p-6 text-center">
          {citizensWin ? (
            <>
              <Users className="w-16 h-16 text-[#27AE60] mx-auto mb-3" />
              <p className="text-white text-lg">
                نجح اللاعبون في كشف المُخادِع!
              </p>
            </>
          ) : (
            <>
              <Trophy className="w-16 h-16 text-[#F39C12] mx-auto mb-3" />
              <p className="text-white text-lg">
                نجا المُخادِع من الكشف!
              </p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Scores */}
      <Card className="bg-[#16213E]/80 border-[#2A2A4E]">
        <CardContent className="p-4">
          <h3 className="text-white font-bold flex items-center gap-2 mb-3">
            <TrendingUp className="w-5 h-5 text-[#F39C12]" />
            النقاط
          </h3>
          <div className="space-y-2">
            {sortedPlayers.map((player, index) => {
              const score = roundResult?.scores[player.id] || 0;
              return (
                <div
                  key={player.id}
                  className="flex items-center gap-3 p-2 rounded-lg bg-[#1A1A2E]"
                >
                  <span className="text-[#F39C12] font-bold w-6 text-center">#{index + 1}</span>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                    style={{ backgroundColor: player.avatar }}
                  >
                    {player.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-white font-medium flex-1">{player.name}</span>
                  {player.id === roomState.impostorId && (
                    <Badge className="bg-[#E94560]/20 text-[#E94560] border-[#E94560]/30 text-xs">
                      مخادع
                    </Badge>
                  )}
                  <span className="text-[#F39C12] font-bold font-mono">{score}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <p className="text-center text-[#5A5A7A] text-sm mt-4">
        الجولة التالية تبدأ بعد قليل...
      </p>
    </div>
  );
}
