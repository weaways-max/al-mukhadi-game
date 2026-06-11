import { useState, useEffect } from "react";
import type { RoomState } from "@contracts/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Eye, EyeOff, Send, Clock, UserCheck } from "lucide-react";

interface WritingPhaseProps {
  word: string;
  role: "citizen" | "impostor" | null;
  roomState: RoomState;
  onSubmitAnswer: (answer: string) => void;
  timeLimit: number;
}

export default function WritingPhase({ word, role, roomState, onSubmitAnswer, timeLimit }: WritingPhaseProps) {
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showWord, setShowWord] = useState(true);
  const [timeLeft, setTimeLeft] = useState(timeLimit);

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
    if (timeLeft === 0 && !submitted) {
      onSubmitAnswer(answer);
      setSubmitted(true);
    }
  }, [timeLeft, submitted, answer, onSubmitAnswer]);

  const handleSubmit = () => {
    if (answer.trim().length < 3) return;
    onSubmitAnswer(answer.trim());
    setSubmitted(true);
  };

  const isImpostor = role === "impostor";
  const readyCount = roomState.players.filter(p => p.hasSubmitted).length;
  const totalCount = roomState.players.filter(p => p.isConnected).length;

  return (
    <div className="max-w-lg mx-auto p-4 animate-fade-in">
      {/* Timer */}
      <div className="text-center mb-4">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${timeLeft <= 10 ? "bg-[#E94560]/20 border border-[#E94560]/40" : "bg-[#16213E] border border-[#2A2A4E]"}`}>
          <Clock className={`w-5 h-5 ${timeLeft <= 10 ? "text-[#E94560] animate-pulse" : "text-[#F39C12]"}`} />
          <span className={`font-mono text-2xl font-bold ${timeLeft <= 10 ? "text-[#E94560]" : "text-white"}`}>
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Secret Word Card */}
      {!submitted && (
        <Card className="mb-4 overflow-hidden border-0">
          <CardContent className="p-0">
            <div
              className={`relative p-6 card-gradient ${isImpostor ? "animate-pulse-glow" : "gold-glow"} rounded-2xl`}
            >
              <div className="absolute top-3 left-3">
                <button
                  onClick={() => setShowWord(!showWord)}
                  className="p-2 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
                >
                  {showWord ? (
                    <EyeOff className="w-4 h-4 text-white" />
                  ) : (
                    <Eye className="w-4 h-4 text-white" />
                  )}
                </button>
              </div>

              <div className="text-center">
                <Badge className={`mb-2 ${isImpostor ? "bg-[#E94560]/30 text-white border-[#E94560]/50" : "bg-white/20 text-white border-white/30"}`}>
                  {isImpostor ? "أنت المُخادِع!" : "أنت لاعب عادي"}
                </Badge>

                <p className="text-white/80 text-sm mb-2">
                  {isImpostor ? "وصف الكلمة التالية بدون أن تكشف أنك المخادع:" : "وصف الكلمة التالية:"}
                </p>

                {showWord ? (
                  <h2 className="text-4xl font-black text-white drop-shadow-lg">
                    {word}
                  </h2>
                ) : (
                  <div className="h-12 flex items-center justify-center">
                    <span className="text-white/60 text-lg">*** مخفي ***</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Answer Input */}
      {!submitted ? (
        <Card className="bg-[#16213E]/80 border-[#2A2A4E]">
          <CardContent className="p-4 space-y-3">
            <label className="text-[#B0B3C7] text-sm block text-right">
              اكتب وصفاً أو إجابة موجزة
            </label>
            <Textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="اكتب وصفاً للكلمة بدون ذكرها مباشرة..."
              className="bg-[#1A1A2E] border-[#2A2A4E] text-white text-right placeholder:text-[#5A5A7A] min-h-[100px] focus:border-[#E94560] focus:ring-[#E94560]/20"
              disabled={submitted}
              maxLength={200}
              dir="rtl"
            />
            <div className="flex items-center justify-between">
              <span className={`text-xs ${answer.length < 3 ? "text-[#E94560]" : "text-[#27AE60]"}`}>
                {answer.length}/200
              </span>
              <Button
                onClick={handleSubmit}
                disabled={answer.trim().length < 3 || submitted}
                className="btn-primary-gradient hover:opacity-90 text-white font-bold px-6 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
              >
                <Send className="w-4 h-4 ml-2" />
                إرسال
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Submitted State */
        <Card className="bg-[#16213E]/80 border-[#27AE60]/40">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-[#27AE60]/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <UserCheck className="w-8 h-8 text-[#27AE60]" />
            </div>
            <h3 className="text-white font-bold text-lg mb-1">تم الإرسال!</h3>
            <p className="text-[#B0B3C7] text-sm">في انتظار بقية اللاعبين...</p>
            <div className="mt-3 bg-[#1A1A2E] rounded-lg p-3 text-right">
              <p className="text-[#B0B3C7] text-xs mb-1">إجابتك:</p>
              <p className="text-white">{answer}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Players Status */}
      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        {roomState.players.filter(p => p.isConnected).map(p => (
          <div
            key={p.id}
            className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs ${
              p.hasSubmitted ? "bg-[#27AE60]/20 text-[#27AE60] border border-[#27AE60]/30" : "bg-[#2A2A4E] text-[#B0B3C7]"
            }`}
          >
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.avatar }} />
            {p.name}
            {p.hasSubmitted && <UserCheck className="w-3 h-3" />}
          </div>
        ))}
      </div>

      <p className="text-center text-[#5A5A7A] text-sm mt-2">
        {readyCount}/{totalCount} جاهزون
      </p>
    </div>
  );
}
