import { useState, useEffect } from "react";
import type { RoomState } from "@contracts/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, AlertTriangle, CheckCircle, Crown } from "lucide-react";

interface DeceiverChanceProps {
  roomState: RoomState;
  isImpostor: boolean;
  options: string[];
  onSubmitGuess: (guessedWord: string) => void;
  deceiverResult: {
    correct: boolean;
    correctWord: string;
  } | null;
}

export default function DeceiverChance({ roomState, isImpostor, options, onSubmitGuess, deceiverResult }: DeceiverChanceProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);

  const impostorPlayer = roomState.players.find(p => p.id === roomState.impostorId);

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
  }, []);

  const handleSubmit = () => {
    if (!selected) return;
    onSubmitGuess(selected);
    setSubmitted(true);
  };

  // Show result
  if (deceiverResult) {
    return (
      <div className="max-w-lg mx-auto p-4 animate-fade-in">
        <Card className={`${
          deceiverResult.correct ? "bg-[#F39C12]/20 border-[#F39C12]/40" : "bg-[#27AE60]/20 border-[#27AE60]/40"
        }`}>
          <CardContent className="p-6 text-center">
            {deceiverResult.correct ? (
              <>
                <Crown className="w-16 h-16 text-[#F39C12] mx-auto mb-3" />
                <h3 className="text-[#F39C12] font-bold text-2xl mb-2">المُخادِع فاز!</h3>
                <p className="text-white mb-2">
                  خمن المُخادِع الكلمة الصحيحة: <strong>{deceiverResult.correctWord}</strong>
                </p>
                <p className="text-[#B0B3C7]">لقد خدع الجميع بذكاء!</p>
              </>
            ) : (
              <>
                <CheckCircle className="w-16 h-16 text-[#27AE60] mx-auto mb-3" />
                <h3 className="text-[#27AE60] font-bold text-2xl mb-2">فاز اللاعبون!</h3>
                <p className="text-white mb-2">
                  الكلمة الصحيحة كانت: <strong>{deceiverResult.correctWord}</strong>
                </p>
                <p className="text-[#B0B3C7]">المُخادِع لم يخمنها!</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // If not impostor, show waiting screen
  if (!isImpostor) {
    return (
      <div className="max-w-lg mx-auto p-4 animate-fade-in">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">فرصة نجاة المُخادِع</h2>
          <p className="text-[#B0B3C7]">{impostorPlayer?.name} يحاول تخمين الكلمة الصحيحة...</p>
        </div>

        <Card className="bg-[#16213E]/80 border-[#2A2A4E]">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 bg-[#F39C12]/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <AlertTriangle className="w-10 h-10 text-[#F39C12]" />
            </div>
            <div className="flex items-center justify-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-[#E94560] animate-pulse" />
              <span className="font-mono text-2xl font-bold text-white">{timeLeft}s</span>
            </div>
            <p className="text-[#B0B3C7]">في انتظار تخمين المُخادِع...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Impostor's guessing UI
  return (
    <div className="max-w-lg mx-auto p-4 animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">فرصتك الأخيرة!</h2>
        <p className="text-[#B0B3C7]">تم اكتشافك! لكن يمكنك الفوز إذا خمنت الكلمة الصحيحة</p>
        <Badge className="mt-2 bg-[#E94560]/20 text-[#E94560] border-[#E94560]/30">
          <AlertTriangle className="w-3 h-3 ml-1" />
          اختر بحكمة!
        </Badge>
      </div>

      <div className="text-center mb-4">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${timeLeft <= 10 ? "bg-[#E94560]/20 border border-[#E94560]/40" : "bg-[#16213E] border border-[#2A2A4E]"}`}>
          <Clock className={`w-5 h-5 ${timeLeft <= 10 ? "text-[#E94560] animate-pulse" : "text-[#F39C12]"}`} />
          <span className={`font-mono text-2xl font-bold ${timeLeft <= 10 ? "text-[#E94560]" : "text-white"}`}>
            {timeLeft}
          </span>
        </div>
      </div>

      {!submitted ? (
        <div className="space-y-3">
          <p className="text-[#B0B3C7] text-center mb-4">ما هي الكلمة الصحيحة؟</p>
          {options.map((option, index) => (
            <button
              key={index}
              onClick={() => setSelected(option)}
              className={`w-full transition-all duration-200 ${
                selected === option ? "scale-[1.02]" : "hover:scale-[1.01]"
              }`}
            >
              <Card className={`${
                selected === option
                  ? "bg-[#F39C12]/20 border-[#F39C12] shadow-lg shadow-[#F39C12]/20"
                  : "bg-[#16213E]/80 border-[#2A2A4E] hover:border-[#F39C12]/50"
              }`}>
                <CardContent className="p-4 text-center">
                  <span className="text-white font-bold text-lg">{option}</span>
                </CardContent>
              </Card>
            </button>
          ))}

          <Button
            onClick={handleSubmit}
            disabled={!selected}
            className="w-full mt-4 bg-[#F39C12] hover:bg-[#E67E22] text-white font-bold py-6 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          >
            <AlertTriangle className="w-5 h-5 ml-2" />
            تأكيد التخمين
          </Button>
        </div>
      ) : (
        <div className="text-center py-8">
          <CheckCircle className="w-16 h-16 text-[#F39C12] mx-auto mb-3" />
          <h3 className="text-white font-bold text-lg">تم التخمين!</h3>
          <p className="text-[#B0B3C7]">في انتظار النتيجة...</p>
        </div>
      )}
    </div>
  );
}
