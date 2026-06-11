import type { RoomState } from "@contracts/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Crown, TrendingUp, RotateCcw, Home } from "lucide-react";

interface GameOverProps {
  gameOver: {
    finalScores: Record<string, number>;
    winner: string;
    impostorName: string;
  } | null;
  roomState: RoomState;
  isHost: boolean;
  onPlayAgain: () => void;
  onLeave: () => void;
}

export default function GameOver({ gameOver, roomState, isHost, onPlayAgain, onLeave }: GameOverProps) {
  const finalScores = gameOver?.finalScores || {};

  // Sort players by final score
  const sortedPlayers = [...roomState.players]
    .filter(p => p.isConnected)
    .sort((a, b) => (finalScores[b.id] || 0) - (finalScores[a.id] || 0));

  const winner = sortedPlayers[0];

  return (
    <div className="max-w-lg mx-auto p-4 animate-fade-in">
      {/* Winner celebration */}
      <div className="text-center mb-6">
        <div className="relative inline-block">
          <div className="absolute inset-0 bg-[#F39C12] rounded-full blur-2xl opacity-30 animate-pulse" />
          <div className="relative w-24 h-24 bg-gradient-to-br from-[#F39C12] to-[#E67E22] rounded-full flex items-center justify-center mx-auto mb-4 gold-glow">
            <Crown className="w-12 h-12 text-white" />
          </div>
        </div>
        <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F39C12] to-[#E94560] mb-2">
          نهاية اللعبة!
        </h2>
        {winner && (
          <p className="text-white text-xl">
            الفائز: <strong className="text-[#F39C12]">{winner.name}</strong>
          </p>
        )}
      </div>

      {/* Podium */}
      <div className="flex items-end justify-center gap-2 mb-6">
        {sortedPlayers.slice(0, 3).map((player, index) => {
          const orders = [1, 0, 2]; // 2nd, 1st, 3rd
          const actualIndex = orders[index];
          const medalColors = ["bg-[#C0C0C0]", "bg-[#F39C12]", "bg-[#CD7F32]"];
          const heightsReordered = ["h-16", "h-28", "h-20"];

          if (index >= sortedPlayers.length) return null;

          return (
            <div
              key={player.id}
              className="flex flex-col items-center"
              style={{ order: actualIndex }}
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold mb-2 ring-2 ring-white/20"
                style={{ backgroundColor: player.avatar }}
              >
                {player.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-white text-xs font-medium mb-1 text-center truncate max-w-[60px]">
                {player.name}
              </span>
              <div className={`${heightsReordered[index]} ${medalColors[index]} rounded-t-lg w-16 flex items-end justify-center pb-2`}>
                <span className="text-white font-bold text-lg">#{index === 1 ? 1 : index === 0 ? 2 : 3}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Final Scores */}
      <Card className="bg-[#16213E]/80 border-[#2A2A4E] mb-4">
        <CardContent className="p-4">
          <h3 className="text-white font-bold flex items-center gap-2 mb-3">
            <TrendingUp className="w-5 h-5 text-[#F39C12]" />
            النتائج النهائية
          </h3>
          <div className="space-y-2">
            {sortedPlayers.map((player, index) => {
              const score = finalScores[player.id] || 0;
              return (
                <div
                  key={player.id}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    index === 0 ? "bg-[#F39C12]/20 border border-[#F39C12]/30" : "bg-[#1A1A2E]"
                  }`}
                >
                  <span className={`font-bold w-6 text-center ${index === 0 ? "text-[#F39C12]" : "text-[#5A5A7A]"}`}>
                    #{index + 1}
                  </span>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                    style={{ backgroundColor: player.avatar }}
                  >
                    {player.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-white font-medium flex-1">{player.name}</span>
                  {player.id === roomState.hostId && (
                    <Badge className="bg-[#F39C12]/20 text-[#F39C12] border-[#F39C12]/30 text-xs">
                      مضيف
                    </Badge>
                  )}
                  <Trophy className={`w-4 h-4 ${index === 0 ? "text-[#F39C12]" : "text-[#5A5A7A]"}`} />
                  <span className="text-[#F39C12] font-bold font-mono text-lg">{score}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Action buttons */}
      <div className="space-y-2">
        {isHost && (
          <Button
            onClick={onPlayAgain}
            className="w-full btn-success-gradient hover:opacity-90 text-white font-bold py-6 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <RotateCcw className="w-5 h-5 ml-2" />
            العب مرة أخرى
          </Button>
        )}
        <Button
          onClick={onLeave}
          variant="outline"
          className="w-full border-[#2A2A4E] text-[#B0B3C7] hover:bg-[#16213E] py-6 rounded-xl"
        >
          <Home className="w-5 h-5 ml-2" />
          العودة للرئيسية
        </Button>
      </div>
    </div>
  );
}
