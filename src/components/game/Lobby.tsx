import type { RoomState } from "@contracts/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Crown, User, Copy, CheckCircle, Settings } from "lucide-react";
import { useState, useEffect } from "react";
import { trpc } from "@/providers/trpc";

interface LobbyProps {
  roomState: RoomState;
  isHost: boolean;
  onStartGame: () => void;
  onUpdateSettings: (settings: { packId?: number }) => void;
}

export default function Lobby({ roomState, isHost, onStartGame, onUpdateSettings }: LobbyProps) {
  const [copied, setCopied] = useState(false);
  const [selectedPack, setSelectedPack] = useState(roomState.settings.packId.toString());

  const packsQuery = trpc.questionPack.list.useQuery({ playerPoints: 0 });
  const packs = packsQuery.data || [];

  useEffect(() => {
    if (selectedPack !== roomState.settings.packId.toString()) {
      onUpdateSettings({ packId: parseInt(selectedPack) });
    }
  }, [selectedPack]);

  const connectedPlayers = roomState.players.filter(p => p.isConnected);
  const canStart = connectedPlayers.length >= 3;

  const copyCode = () => {
    navigator.clipboard.writeText(roomState.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto p-4 animate-fade-in">
      {/* Room Code Display */}
      <div className="text-center mb-6">
        <p className="text-[#B0B3C7] text-sm mb-2">كود الغرفة - شاركه مع أصدقائك</p>
        <button
          onClick={copyCode}
          className="inline-flex items-center gap-3 bg-[#16213E] border-2 border-[#F39C12] rounded-2xl px-8 py-4 hover:border-[#E94560] transition-colors group"
        >
          <span className="text-4xl md:text-5xl font-mono font-black text-[#F39C12] tracking-[0.3em]">
            {roomState.code}
          </span>
          {copied ? (
            <CheckCircle className="w-6 h-6 text-[#27AE60]" />
          ) : (
            <Copy className="w-6 h-6 text-[#5A5A7A] group-hover:text-[#F39C12] transition-colors" />
          )}
        </button>
        {copied && <p className="text-[#27AE60] text-sm mt-1">تم النسخ!</p>}
      </div>

      {/* Players List */}
      <Card className="bg-[#16213E]/80 border-[#2A2A4E] mb-4">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-bold flex items-center gap-2">
              <User className="w-5 h-5 text-[#E94560]" />
              اللاعبون
              <Badge className="bg-[#E94560]/20 text-[#E94560] border-[#E94560]/30">
                {connectedPlayers.length}/{roomState.settings.maxPlayers}
              </Badge>
            </h3>
          </div>

          <ScrollArea className="h-48">
            <div className="space-y-2">
              {connectedPlayers.map((player, index) => (
                <div
                  key={player.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#1A1A2E] border border-[#2A2A4E] animate-scale-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: player.avatar }}
                  >
                    {player.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-white font-medium flex-1">{player.name}</span>
                  {player.isHost && (
                    <Badge className="bg-[#F39C12]/20 text-[#F39C12] border-[#F39C12]/30 flex items-center gap-1">
                      <Crown className="w-3 h-3" />
                      مضيف
                    </Badge>
                  )}
                  <div className="w-2 h-2 rounded-full bg-[#27AE60]" />
                </div>
              ))}

              {Array.from({ length: Math.max(0, 3 - connectedPlayers.length) }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#1A1A2E]/50 border border-dashed border-[#2A2A4E]/50"
                >
                  <div className="w-10 h-10 rounded-full bg-[#2A2A4E] flex items-center justify-center">
                    <User className="w-5 h-5 text-[#5A5A7A]" />
                  </div>
                  <span className="text-[#5A5A7A]">في انتظار لاعب...</span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Settings - Host Only */}
      {isHost && (
        <Card className="bg-[#16213E]/80 border-[#2A2A4E] mb-4">
          <CardContent className="p-4">
            <h3 className="text-white font-bold flex items-center gap-2 mb-3">
              <Settings className="w-5 h-5 text-[#F39C12]" />
              الإعدادات
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-[#B0B3C7] text-sm block mb-1">حزمة الأسئلة</label>
                <Select value={selectedPack} onValueChange={setSelectedPack}>
                  <SelectTrigger className="bg-[#1A1A2E] border-[#2A2A4E] text-white">
                    <SelectValue placeholder="اختر حزمة الأسئلة" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#16213E] border-[#2A2A4E]">
                    {packs.map(pack => (
                      <SelectItem
                        key={pack.id}
                        value={pack.id.toString()}
                        disabled={!pack.isUnlocked}
                        className="text-white focus:bg-[#E94560]/20 focus:text-white"
                      >
                        <div className="flex items-center gap-2">
                          <span>{pack.name}</span>
                          <span className="text-xs text-[#5A5A7A]">({pack.difficulty})</span>
                          {!pack.isUnlocked && (
                            <span className="text-xs text-[#E94560]">قفل</span>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Start Button */}
      <div className="text-center">
        {isHost ? (
          <Button
            onClick={onStartGame}
            disabled={!canStart}
            className="w-full md:w-auto px-12 py-6 btn-primary-gradient hover:opacity-90 text-white font-bold text-lg rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-6 h-6 ml-2" />
            ابدأ اللعبة
          </Button>
        ) : (
          <div className="text-[#B0B3C7] flex items-center justify-center gap-2">
            <div className="w-5 h-5 border-2 border-[#F39C12] border-t-transparent rounded-full animate-spin" />
            في انتظار المضيف ليبدأ اللعبة...
          </div>
        )}

        {!canStart && isHost && (
          <p className="text-[#E94560] text-sm mt-2">
            يجب أن يكون هناك 3 لاعبين على الأقل لبدء اللعبة
          </p>
        )}
      </div>
    </div>
  );
}
