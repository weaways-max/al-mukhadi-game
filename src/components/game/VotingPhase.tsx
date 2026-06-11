import { useState } from "react";
import type { RoomState } from "@contracts/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Vote, AlertTriangle, XCircle } from "lucide-react";

interface VotingPhaseProps {
  roomState: RoomState;
  playerId: string;
  onCastVote: (targetId: string) => void;
  votingResults: {
    votes: Record<string, number>;
    eliminated: string;
    isImpostor: boolean;
  } | null;
}

export default function VotingPhase({ roomState, playerId, onCastVote, votingResults }: VotingPhaseProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [voted, setVoted] = useState(false);

  const connectedPlayers = roomState.players.filter(p => p.isConnected);
  const myId = playerId;

  const handleVote = () => {
    if (!selected) return;
    onCastVote(selected);
    setVoted(true);
  };

  // Show voting results
  if (votingResults) {
    const eliminatedPlayer = roomState.players.find(p => p.id === votingResults.eliminated);

    return (
      <div className="max-w-lg mx-auto p-4 animate-fade-in">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">نتائج التصويت</h2>
        </div>

        {/* Vote counts */}
        <div className="space-y-2 mb-4">
          {connectedPlayers.map(player => {
            const voteCount = votingResults.votes[player.id] || 0;
            const isEliminated = player.id === votingResults.eliminated;
            return (
              <Card
                key={player.id}
                className={`${
                  isEliminated
                    ? votingResults.isImpostor
                      ? "bg-[#27AE60]/20 border-[#27AE60]/40"
                      : "bg-[#E94560]/20 border-[#E94560]/40"
                    : "bg-[#16213E]/80 border-[#2A2A4E]"
                }`}
              >
                <CardContent className="p-3 flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: player.avatar }}
                  >
                    {player.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-white font-medium flex-1">{player.name}</span>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: voteCount }).map((_, i) => (
                      <Vote key={i} className="w-4 h-4 text-[#E94560]" />
                    ))}
                    <Badge className="bg-[#1A1A2E] text-white ml-2">{voteCount} صوت</Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Result announcement */}
        <Card className={`${
          votingResults.isImpostor ? "bg-[#27AE60]/20 border-[#27AE60]/40" : "bg-[#E94560]/20 border-[#E94560]/40"
        }`}>
          <CardContent className="p-6 text-center">
            {votingResults.isImpostor ? (
              <>
                <CheckCircle className="w-16 h-16 text-[#27AE60] mx-auto mb-3" />
                <h3 className="text-[#27AE60] font-bold text-xl mb-1">اكتشفتموه!</h3>
                <p className="text-white">
                  {eliminatedPlayer?.name} كان المُخادِع! لكن لديه فرصة أخيرة...
                </p>
              </>
            ) : (
              <>
                <XCircle className="w-16 h-16 text-[#E94560] mx-auto mb-3" />
                <h3 className="text-[#E94560] font-bold text-xl mb-1">أخطأتم!</h3>
                <p className="text-white">
                  {eliminatedPlayer?.name} ليس المُخادِع! المُخادِع نجا هذه المرة.
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Voting UI
  return (
    <div className="max-w-lg mx-auto p-4 animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">التصويت</h2>
        <p className="text-[#B0B3C7]">اختر من تعتقد أنه المُخادِع</p>
        <Badge className="mt-2 bg-[#E94560]/20 text-[#E94560] border-[#E94560]/30">
          <AlertTriangle className="w-3 h-3 ml-1" />
          لا يمكنك التصويت لنفسك
        </Badge>
      </div>

      {!voted ? (
        <div className="space-y-2">
          {connectedPlayers
            .filter(p => p.id !== myId)
            .map(player => (
              <button
                key={player.id}
                onClick={() => setSelected(selected === player.id ? null : player.id)}
                className={`w-full text-right transition-all duration-200 ${
                  selected === player.id
                    ? "scale-[1.02]"
                    : "hover:scale-[1.01]"
                }`}
              >
                <Card className={`${
                  selected === player.id
                    ? "bg-[#E94560]/20 border-[#E94560] shadow-lg shadow-[#E94560]/20"
                    : "bg-[#16213E]/80 border-[#2A2A4E] hover:border-[#E94560]/50"
                }`}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold transition-all ${
                        selected === player.id ? "ring-2 ring-[#E94560] ring-offset-2 ring-offset-[#1A1A2E]" : ""
                      }`}
                      style={{ backgroundColor: player.avatar }}
                    >
                      {player.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-white font-medium flex-1">{player.name}</span>
                    {selected === player.id && (
                      <CheckCircle className="w-6 h-6 text-[#E94560]" />
                    )}
                  </CardContent>
                </Card>
              </button>
            ))}

          <Button
            onClick={handleVote}
            disabled={!selected}
            className="w-full mt-4 btn-primary-gradient hover:opacity-90 text-white font-bold py-6 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          >
            <Vote className="w-5 h-5 ml-2" />
            صوّت
          </Button>
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-[#27AE60]/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <CheckCircle className="w-8 h-8 text-[#27AE60]" />
          </div>
          <h3 className="text-white font-bold text-lg">تم التصويت!</h3>
          <p className="text-[#B0B3C7]">في انتظار بقية اللاعبين...</p>
        </div>
      )}
    </div>
  );
}
