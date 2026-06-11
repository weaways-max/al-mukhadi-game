import { useState } from "react";
import { useNavigate } from "react-router";
import { useGameState } from "@/hooks/useGameState";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { LogIn, PlusCircle, Users, Sparkles, AlertCircle } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const { createRoom, joinRoom, error, clearError } = useGameState();

  const [playerName, setPlayerName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [showError, setShowError] = useState(false);

  const handleCreateRoom = async () => {
    if (!playerName.trim()) {
      setShowError(true);
      return;
    }
    setIsCreating(true);
    createRoom(playerName.trim());
    setTimeout(() => {
      navigate("/game");
    }, 500);
  };

  const handleJoinRoom = async () => {
    if (!playerName.trim()) {
      setShowError(true);
      return;
    }
    if (!roomCode.trim()) {
      setShowError(true);
      return;
    }
    setIsJoining(true);
    joinRoom(roomCode.trim(), playerName.trim());
    setTimeout(() => {
      navigate("/game");
    }, 500);
  };

  return (
    <div className="min-h-screen game-gradient flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-[#E94560] rounded-full opacity-10 blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-48 h-48 bg-[#F39C12] rounded-full opacity-10 blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-[#27AE60] rounded-full opacity-10 blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      {/* Logo */}
      <div className="relative z-10 mb-8 text-center animate-float">
        <img
          src="/avatar-deceiver.png"
          alt="المخادع"
          className="w-24 h-24 md:w-32 md:h-32 mx-auto mb-4 drop-shadow-2xl"
        />
        <h1 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F39C12] via-[#E94560] to-[#F39C12] text-glow mb-2">
          المُخادِع
        </h1>
        <p className="text-[#B0B3C7] text-lg">اكتشف من يكذب عليك!</p>
      </div>

      {/* Main Card */}
      <Card className="w-full max-w-md bg-[#16213E]/90 border-[#2A2A4E] backdrop-blur-sm relative z-10 animate-slide-up">
        <CardHeader className="text-center pb-2">
          <div className="flex items-center justify-center gap-2 text-[#E94560]">
            <Sparkles className="w-5 h-5" />
            <CardTitle className="text-xl text-white">ابدأ اللعب</CardTitle>
            <Sparkles className="w-5 h-5" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Name Input */}
          <div>
            <label className="block text-sm text-[#B0B3C7] mb-1 text-right">اسمك</label>
            <Input
              value={playerName}
              onChange={(e) => {
                setPlayerName(e.target.value);
                setShowError(false);
              }}
              placeholder="أدخل اسمك..."
              className="bg-[#1A1A2E] border-[#2A2A4E] text-white text-right placeholder:text-[#5A5A7A] focus:border-[#E94560] focus:ring-[#E94560]/20"
              onKeyDown={(e) => {
                if (e.key === "Enter" && playerName.trim()) {
                  const activeTab = document.querySelector('[data-state="active"]');
                  if (activeTab?.getAttribute("value") === "join") {
                    handleJoinRoom();
                  } else {
                    handleCreateRoom();
                  }
                }
              }}
            />
            {showError && !playerName.trim() && (
              <p className="text-[#E94560] text-xs mt-1 text-right flex items-center justify-end gap-1">
                <AlertCircle className="w-3 h-3" />
                الرجاء إدخال اسمك
              </p>
            )}
          </div>

          <Tabs defaultValue="create" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-[#1A1A2E]">
              <TabsTrigger value="create" className="data-[state=active]:bg-[#E94560] data-[state=active]:text-white text-[#B0B3C7]">
                <PlusCircle className="w-4 h-4 ml-1" />
                إنشاء غرفة
              </TabsTrigger>
              <TabsTrigger value="join" className="data-[state=active]:bg-[#E94560] data-[state=active]:text-white text-[#B0B3C7]">
                <LogIn className="w-4 h-4 ml-1" />
                انضمام
              </TabsTrigger>
            </TabsList>

            <TabsContent value="create" className="mt-4">
              <Button
                onClick={handleCreateRoom}
                disabled={isCreating}
                className="w-full btn-primary-gradient hover:opacity-90 text-white font-bold py-6 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                {isCreating ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <PlusCircle className="w-5 h-5 ml-2" />
                    إنشاء غرفة جديدة
                  </>
                )}
              </Button>
            </TabsContent>

            <TabsContent value="join" className="mt-4 space-y-3">
              <div>
                <label className="block text-sm text-[#B0B3C7] mb-1 text-right">كود الغرفة</label>
                <Input
                  value={roomCode}
                  onChange={(e) => {
                    setRoomCode(e.target.value.toUpperCase());
                    setShowError(false);
                  }}
                  placeholder="XXXXXX"
                  className="bg-[#1A1A2E] border-[#2A2A4E] text-white text-center font-mono text-lg tracking-widest placeholder:text-[#5A5A7A] focus:border-[#E94560] focus:ring-[#E94560]/20"
                  maxLength={6}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleJoinRoom();
                  }}
                />
                {showError && !roomCode.trim() && playerName.trim() && (
                  <p className="text-[#E94560] text-xs mt-1 text-right flex items-center justify-end gap-1">
                    <AlertCircle className="w-3 h-3" />
                    الرجاء إدخال كود الغرفة
                  </p>
                )}
              </div>
              <Button
                onClick={handleJoinRoom}
                disabled={isJoining}
                className="w-full btn-success-gradient hover:opacity-90 text-white font-bold py-6 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                {isJoining ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-5 h-5 ml-2" />
                    الانضمام للغرفة
                  </>
                )}
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Footer info */}
      <div className="mt-8 text-center relative z-10">
        <div className="flex items-center gap-4 text-[#5A5A7A] text-sm">
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>3-12 لاعب</span>
          </div>
          <span>|</span>
          <span>لعبة تفاعلية جماعية</span>
          <span>|</span>
          <span>مجانية</span>
        </div>
      </div>

      {/* Error Dialog */}
      <Dialog open={!!error} onOpenChange={clearError}>
        <DialogContent className="bg-[#16213E] border-[#E94560]/50 text-white">
          <DialogHeader>
            <DialogTitle className="text-[#E94560] flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              خطأ
            </DialogTitle>
            <DialogDescription className="text-[#B0B3C7]">
              {error}
            </DialogDescription>
          </DialogHeader>
          <Button onClick={clearError} className="bg-[#E94560] hover:bg-[#C0392B]">
            حاول مرة أخرى
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
