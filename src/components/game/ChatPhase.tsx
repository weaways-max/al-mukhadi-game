import { useState, useRef, useEffect } from "react";
import type { RoomState, ChatMessage } from "@contracts/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, CheckCircle, Clock, Users } from "lucide-react";

interface ChatPhaseProps {
  roomState: RoomState;
  messages: ChatMessage[];
  playerId: string;
  onSendMessage: (message: string) => void;
  onEndDiscussion: () => void;
  timeLimit: number;
}

export default function ChatPhase({ roomState, messages, playerId, onSendMessage, onEndDiscussion, timeLimit }: ChatPhaseProps) {
  const [message, setMessage] = useState("");
  const [ended, setEnded] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const scrollRef = useRef<HTMLDivElement>(null);

  const endedCount = roomState.players.filter(p => p.hasClickedEndDiscussion).length;
  const totalCount = roomState.players.filter(p => p.isConnected).length;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLimit]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!message.trim()) return;
    onSendMessage(message.trim());
    setMessage("");
  };

  const handleEnd = () => {
    setEnded(true);
    onEndDiscussion();
  };

  return (
    <div className="max-w-2xl mx-auto p-4 h-[calc(100vh-80px)] flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${timeLeft <= 30 ? "bg-[#E94560]/20 border border-[#E94560]/40" : "bg-[#16213E] border border-[#2A2A4E]"}`}>
          <Clock className={`w-4 h-4 ${timeLeft <= 30 ? "text-[#E94560]" : "text-[#F39C12]"}`} />
          <span className={`font-mono font-bold ${timeLeft <= 30 ? "text-[#E94560]" : "text-white"}`}>
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
          </span>
        </div>

        <h2 className="text-white font-bold flex items-center gap-2">
          <Users className="w-5 h-5 text-[#E94560]" />
          النقاش
        </h2>

        <div className="flex items-center gap-1 text-[#5A5A7A] text-xs">
          <CheckCircle className="w-4 h-4" />
          {endedCount}/{totalCount}
        </div>
      </div>

      {/* Answers Summary */}
      <Card className="bg-[#16213E]/60 border-[#2A2A4E] mb-3 flex-shrink-0">
        <CardContent className="p-3">
          <p className="text-[#F39C12] text-xs font-bold mb-2 text-right">الإجابات:</p>
          <div className="grid grid-cols-1 gap-1 max-h-24 overflow-y-auto">
            {Object.entries(roomState.answers).map(([playerId, answer]) => {
              const player = roomState.players.find(p => p.id === playerId);
              return (
                <div key={playerId} className="flex items-center gap-2 text-xs">
                  <div className="w-5 h-5 rounded-full flex-shrink-0" style={{ backgroundColor: player?.avatar }} />
                  <span className="text-white font-medium flex-shrink-0">{player?.name}:</span>
                  <span className="text-[#B0B3C7] truncate">{answer}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Chat Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-2 mb-3 min-h-0">
        {messages.length === 0 && (
          <div className="text-center text-[#5A5A7A] py-8">
            <p>ابدأ النقاش لكشف المخادع!</p>
            <p className="text-xs mt-1">اسأل أسئلة، حلل الإجابات، واكتشف التناقضات</p>
          </div>
        )}
        {messages.map((msg, index) => {
          const player = roomState.players.find(p => p.id === msg.playerId);
          const isMe = msg.playerId === playerId;
          return (
            <div
              key={index}
              className={`flex gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ backgroundColor: player?.avatar || "#5A5A7A" }}
              >
                {player?.name.charAt(0).toUpperCase()}
              </div>
              <div className={`max-w-[75%] ${isMe ? "items-start" : "items-end"}`}>
                <span className="text-[#5A5A7A] text-xs block mb-0.5">{player?.name}</span>
                <div className={`px-3 py-2 rounded-xl text-sm ${
                  isMe
                    ? "bg-[#E94560] text-white rounded-tr-none"
                    : "bg-[#16213E] text-white border border-[#2A2A4E] rounded-tl-none"
                }`} dir="rtl">
                  {msg.message}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input Area */}
      <div className="flex-shrink-0 space-y-2">
        {!ended ? (
          <>
            <div className="flex gap-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="اكتب رسالتك..."
                className="flex-1 bg-[#16213E] border-[#2A2A4E] text-white text-right placeholder:text-[#5A5A7A] focus:border-[#E94560] focus:ring-[#E94560]/20"
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                dir="rtl"
              />
              <Button
                onClick={handleSend}
                disabled={!message.trim()}
                className="btn-primary-gradient hover:opacity-90 rounded-xl px-4"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <Button
              variant="outline"
              onClick={handleEnd}
              disabled={ended}
              className="w-full border-[#27AE60]/40 text-[#27AE60] hover:bg-[#27AE60]/20 rounded-xl"
            >
              <CheckCircle className="w-4 h-4 ml-2" />
              انهِ النقاش والتصويت
            </Button>
          </>
        ) : (
          <div className="text-center py-2 text-[#27AE60]">
            <CheckCircle className="w-5 h-5 inline ml-1" />
            في انتظار بقية اللاعبين...
          </div>
        )}
      </div>
    </div>
  );
}
