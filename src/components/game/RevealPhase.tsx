import { useEffect, useState } from "react";
import type { RoomState } from "@contracts/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Eye } from "lucide-react";

interface RevealPhaseProps {
  roomState: RoomState;
}

export default function RevealPhase({ roomState }: RevealPhaseProps) {
  const [visibleCards, setVisibleCards] = useState<number>(0);

  useEffect(() => {
    const entries = Object.entries(roomState.answers);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setVisibleCards(i);
      if (i >= entries.length) {
        clearInterval(interval);
      }
    }, 300);
    return () => clearInterval(interval);
  }, [roomState.answers]);

  const answers = Object.entries(roomState.answers).map(([playerId, answer]) => {
    const player = roomState.players.find(p => p.id === playerId);
    return { playerId, answer, player };
  });

  return (
    <div className="max-w-2xl mx-auto p-4 animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">إجابات اللاعبين</h2>
        <p className="text-[#B0B3C7]">اقرأ الإجابات بعناية... اكتشف من المخادع!</p>
        <Badge className="mt-2 bg-[#F39C12]/20 text-[#F39C12] border-[#F39C12]/30">
          <Eye className="w-3 h-3 ml-1" />
          المرحلة التالية: النقاش
        </Badge>
      </div>

      <div className="grid gap-3">
        {answers.map(({ playerId, answer, player }, index) => (
          <Card
            key={playerId}
            className={`bg-[#16213E]/80 border-[#2A2A4E] transition-all duration-500 ${
              index < visibleCards ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
                  style={{ backgroundColor: player?.avatar || "#5A5A7A" }}
                >
                  {player?.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white font-medium">{player?.name}</span>
                  </div>
                  <p className="text-[#B0B3C7] text-right leading-relaxed" dir="rtl">
                    {answer || "..."}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center mt-6 text-[#5A5A7A] text-sm">
        <p>تنتقل للنقاش تلقائياً...</p>
      </div>
    </div>
  );
}
