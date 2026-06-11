import { useState, useEffect, useCallback } from "react";
import { useSocket } from "@/providers/socket";
import type { RoomState, GamePhase, ChatMessage } from "@contracts/types";

interface GameState {
  roomState: RoomState | null;
  phase: GamePhase;
  myWord: string;
  myRole: "citizen" | "impostor" | null;
  playerName: string;
  myId: string;
  isHost: boolean;
  error: string | null;
  countdown: number;
  messages: ChatMessage[];
  votingResults: {
    votes: Record<string, number>;
    eliminated: string;
    isImpostor: boolean;
  } | null;
  deceiverOptions: string[];
  deceiverResult: {
    correct: boolean;
    correctWord: string;
  } | null;
  roundResult: {
    winner: "citizens" | "impostor";
    scores: Record<string, number>;
    roundNumber: number;
    eliminatedPlayerName?: string;
    impostorName?: string;
  } | null;
  gameOver: {
    finalScores: Record<string, number>;
    winner: string;
    impostorName: string;
  } | null;
}

export function useGameState() {
  const socket = useSocket();

  const [state, setState] = useState<GameState>({
    roomState: null,
    phase: "LOBBY",
    myWord: "",
    myRole: null,
    playerName: "",
    myId: "",
    isHost: false,
    error: null,
    countdown: 0,
    messages: [],
    votingResults: null,
    deceiverOptions: [],
    deceiverResult: null,
    roundResult: null,
    gameOver: null,
  });

  // Listen for room state updates
  useEffect(() => {
    const handleRoomState = (roomState: RoomState) => {
      setState(prev => {
        const me = roomState.players.find(p => p.id === socket.id);
        return {
          ...prev,
          roomState,
          phase: roomState.phase,
          myId: socket.id || "",
          isHost: me?.isHost || false,
          error: null,
        };
      });
    };

    const handleYourWord = (data: { word: string; role: "citizen" | "impostor" }) => {
      setState(prev => ({
        ...prev,
        myWord: data.word,
        myRole: data.role,
      }));
    };

    const handleError = (message: string) => {
      setState(prev => ({ ...prev, error: message }));
    };

    const handleRoomNotFound = () => {
      setState(prev => ({ ...prev, error: "الغرفة غير موجودة" }));
    };

    const handleNameTaken = () => {
      setState(prev => ({ ...prev, error: "الاسم مستخدم بالفعل في هذه الغرفة" }));
    };

    const handleNotHost = () => {
      setState(prev => ({ ...prev, error: "فقط المضيف يمكنه بدء اللعبة" }));
    };

    const handleGameAborted = (reason: string) => {
      setState(prev => ({
        ...prev,
        error: reason,
        phase: "LOBBY",
      }));
    };

    const handleChatMessage = (msg: ChatMessage) => {
      setState(prev => ({
        ...prev,
        messages: [...prev.messages, msg],
      }));
    };

    const handleDeceiverOptions = (options: string[]) => {
      setState(prev => ({ ...prev, deceiverOptions: options }));
    };

    const handleVotingResults = (data: { votes: Record<string, number>; eliminated: string; isImpostor: boolean }) => {
      setState(prev => ({ ...prev, votingResults: data }));
    };

    const handleDeceiverResult = (data: { correct: boolean; correctWord: string }) => {
      setState(prev => ({ ...prev, deceiverResult: data }));
    };

    const handleRoundResult = (data: {
      winner: "citizens" | "impostor";
      scores: Record<string, number>;
      roundNumber: number;
      eliminatedPlayerName?: string;
      impostorName?: string;
    }) => {
      setState(prev => ({ ...prev, roundResult: data }));
    };

    const handleGameOver = (data: { finalScores: Record<string, number>; winner: string; impostorName: string }) => {
      setState(prev => ({ ...prev, gameOver: data, phase: "GAME_OVER" }));
    };

    const handleCountdown = (remaining: number) => {
      setState(prev => ({ ...prev, countdown: remaining }));
    };

    socket.on("room_state", handleRoomState);
    socket.on("your_word", handleYourWord);
    socket.on("error", handleError);
    socket.on("room_not_found", handleRoomNotFound);
    socket.on("name_taken", handleNameTaken);
    socket.on("not_host", handleNotHost);
    socket.on("game_aborted", handleGameAborted);
    socket.on("chat_message", handleChatMessage);
    socket.on("voting_results", handleVotingResults);
    socket.on("deceiver_options", handleDeceiverOptions);
    socket.on("deceiver_result", handleDeceiverResult);
    socket.on("round_result", handleRoundResult);
    socket.on("game_over", handleGameOver);
    socket.on("countdown_tick", handleCountdown);

    return () => {
      socket.off("room_state", handleRoomState);
      socket.off("your_word", handleYourWord);
      socket.off("error", handleError);
      socket.off("room_not_found", handleRoomNotFound);
      socket.off("name_taken", handleNameTaken);
      socket.off("not_host", handleNotHost);
      socket.off("game_aborted", handleGameAborted);
      socket.off("chat_message", handleChatMessage);
      socket.off("voting_results", handleVotingResults);
      socket.off("deceiver_options", handleDeceiverOptions);
      socket.off("deceiver_result", handleDeceiverResult);
      socket.off("round_result", handleRoundResult);
      socket.off("game_over", handleGameOver);
      socket.off("countdown_tick", handleCountdown);
    };
  }, [socket]);

  const createRoom = useCallback((playerName: string, packId?: number) => {
    setState(prev => ({ ...prev, playerName }));
    socket.emit("create_room", { playerName, packId });
  }, [socket]);

  const joinRoom = useCallback((roomCode: string, playerName: string) => {
    setState(prev => ({ ...prev, playerName }));
    socket.emit("join_room", { roomCode, playerName });
  }, [socket]);

  const updateSettings = useCallback((settings: { packId?: number; maxPlayers?: number; winPoints?: number; writeTime?: number; chatTime?: number }) => {
    socket.emit("update_settings", settings);
  }, [socket]);

  const startGame = useCallback(() => {
    socket.emit("start_game");
  }, [socket]);

  const submitAnswer = useCallback((answer: string) => {
    socket.emit("submit_answer", answer);
  }, [socket]);

  const sendMessage = useCallback((message: string) => {
    socket.emit("send_message", message);
  }, [socket]);

  const endDiscussion = useCallback(() => {
    socket.emit("end_discussion");
  }, [socket]);

  const castVote = useCallback((targetId: string) => {
    socket.emit("cast_vote", targetId);
  }, [socket]);

  const submitDeceiverGuess = useCallback((guessedWord: string) => {
    socket.emit("deceiver_guess", guessedWord);
  }, [socket]);

  const playAgain = useCallback(() => {
    socket.emit("play_again");
    setState(prev => ({
      ...prev,
      gameOver: null,
      roundResult: null,
      deceiverOptions: [],
      deceiverResult: null,
      votingResults: null,
      messages: [],
      myWord: "",
      myRole: null,
    }));
  }, [socket]);

  const leaveRoom = useCallback(() => {
    socket.emit("leave_room");
    setState({
      roomState: null,
      phase: "LOBBY",
      myWord: "",
      myRole: null,
      playerName: "",
      myId: "",
      isHost: false,
      error: null,
      countdown: 0,
      messages: [],
      votingResults: null,
      deceiverOptions: [],
      deceiverResult: null,
      roundResult: null,
      gameOver: null,
    });
  }, [socket]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    createRoom,
    joinRoom,
    updateSettings,
    startGame,
    submitAnswer,
    sendMessage,
    endDiscussion,
    castVote,
    submitDeceiverGuess,
    playAgain,
    leaveRoom,
    clearError,
  };
}
