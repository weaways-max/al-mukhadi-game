import { useGameState } from "@/hooks/useGameState";
import { useNavigate } from "react-router";
import { useEffect } from "react";
import Lobby from "@/components/game/Lobby";
import WritingPhase from "@/components/game/WritingPhase";
import RevealPhase from "@/components/game/RevealPhase";
import ChatPhase from "@/components/game/ChatPhase";
import VotingPhase from "@/components/game/VotingPhase";
import DeceiverChance from "@/components/game/DeceiverChance";
import RoundEnd from "@/components/game/RoundEnd";
import GameOver from "@/components/game/GameOver";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Game() {
  const {
    phase,
    roomState,
    myWord,
    myRole,
    myId,
    isHost,
    messages,
    votingResults,
    deceiverOptions,
    deceiverResult,
    roundResult,
    gameOver,
    leaveRoom,
    startGame,
    submitAnswer,
    sendMessage,
    endDiscussion,
    castVote,
    submitDeceiverGuess,
    playAgain,
    updateSettings,
  } = useGameState();

  const navigate = useNavigate();

  // Redirect to home if not in a room
  useEffect(() => {
    if (!roomState) {
      navigate("/");
    }
  }, [roomState, navigate]);

  const handleLeave = () => {
    leaveRoom();
    navigate("/");
  };

  if (!roomState) return null;

  return (
    <div className="min-h-screen game-gradient relative">
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#16213E]/80 backdrop-blur-md border-b border-[#2A2A4E] px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLeave}
            className="text-[#B0B3C7] hover:text-white hover:bg-[#E94560]/20"
          >
            <ArrowLeft className="w-4 h-4 ml-1" />
            خروج
          </Button>
        </div>

        <div className="flex items-center gap-4">
          {roomState.code && (
            <div className="bg-[#1A1A2E] px-3 py-1 rounded-lg border border-[#2A2A4E]">
              <span className="text-[#5A5A7A] text-xs">الغرفة: </span>
              <span className="text-[#F39C12] font-mono font-bold tracking-widest">{roomState.code}</span>
            </div>
          )}
          {roomState.currentRound > 0 && (
            <div className="bg-[#1A1A2E] px-3 py-1 rounded-lg border border-[#2A2A4E]">
              <span className="text-[#5A5A7A] text-xs">الجولة: </span>
              <span className="text-white font-bold">{roomState.currentRound}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          {roomState.players.filter(p => p.isConnected).length > 0 && (
            <div className="text-[#B0B3C7] text-sm">
              {roomState.players.filter(p => p.isConnected).length} لاعب
            </div>
          )}
        </div>
      </div>

      {/* Game content */}
      <div className="pt-14 min-h-screen">
        {phase === "LOBBY" && (
          <Lobby
            roomState={roomState}
            isHost={isHost}
            onStartGame={startGame}
            onUpdateSettings={updateSettings}
          />
        )}

        {phase === "WRITING" && (
          <WritingPhase
            word={myWord}
            role={myRole}
            roomState={roomState}
            onSubmitAnswer={submitAnswer}
            timeLimit={roomState.settings.writeTime}
          />
        )}

        {phase === "REVEAL" && (
          <RevealPhase
            roomState={roomState}
          />
        )}

        {phase === "CHAT" && (
          <ChatPhase
            roomState={roomState}
            messages={messages}
            playerId={myId}
            onSendMessage={sendMessage}
            onEndDiscussion={endDiscussion}
            timeLimit={roomState.settings.chatTime}
          />
        )}

        {phase === "VOTING" && (
          <VotingPhase
            roomState={roomState}
            playerId={myId}
            onCastVote={castVote}
            votingResults={votingResults}
          />
        )}

        {phase === "DECEIVER_CHANCE" && (
          <DeceiverChance
            roomState={roomState}
            isImpostor={myRole === "impostor"}
            options={deceiverOptions}
            onSubmitGuess={submitDeceiverGuess}
            deceiverResult={deceiverResult}
          />
        )}

        {phase === "ROUND_END" && (
          <RoundEnd
            roomState={roomState}
            roundResult={roundResult}
          />
        )}

        {phase === "GAME_OVER" && (
          <GameOver
            gameOver={gameOver}
            roomState={roomState}
            isHost={isHost}
            onPlayAgain={playAgain}
            onLeave={handleLeave}
          />
        )}
      </div>
    </div>
  );
}
