export type GamePhase =
  | "LOBBY"
  | "WRITING"
  | "REVEAL"
  | "CHAT"
  | "VOTING"
  | "DECEIVER_CHANCE"
  | "ROUND_END"
  | "GAME_OVER";

export interface Player {
  id: string;
  name: string;
  avatar: string;
  isHost: boolean;
  isConnected: boolean;
  score: number;
  role?: "citizen" | "impostor";
  hasSubmitted: boolean;
  answer?: string;
  hasVoted: boolean;
  votedFor?: string;
  hasClickedEndDiscussion: boolean;
}

export interface ChatMessage {
  playerId: string;
  playerName: string;
  message: string;
  timestamp: number;
}

export interface QuestionPair {
  mainWord: string;
  impostorWord: string;
  distractors: string[];
}

export interface RoomSettings {
  packId: number;
  maxPlayers: number;
  winPoints: number;
  writeTime: number;
  chatTime: number;
}

export interface RoomState {
  code: string;
  hostId: string;
  players: Player[];
  phase: GamePhase;
  settings: RoomSettings;
  currentRound: number;
  impostorId?: string;
  answers: Record<string, string>;
  votes: Record<string, string>;
  chatMessages: ChatMessage[];
  eliminatedPlayerId?: string;
  isImpostorCaught?: boolean;
  deceiverGuess?: string;
  deceiverGuessCorrect?: boolean;
  correctWord?: string;
  roundWinner?: "citizens" | "impostor";
  scores: Record<string, number>;
  finalWinner?: string;
  countdown: number;
}

export interface ServerToClientEvents {
  room_state: (state: RoomState) => void;
  player_joined: (player: Player) => void;
  player_left: (playerId: string) => void;
  settings_updated: (settings: RoomSettings) => void;
  game_starting: () => void;
  phase_transition: (data: {
    phase: GamePhase;
    countdown: number;
    data?: Record<string, unknown>;
  }) => void;
  your_word: (data: { word: string; role: "citizen" | "impostor" }) => void;
  player_ready: (playerId: string) => void;
  timeout_warning: () => void;
  phase_timeout: () => void;
  reveal_answers: (answers: { playerId: string; playerName: string; answer: string; avatar: string }[]) => void;
  chat_message: (msg: ChatMessage) => void;
  discussion_ended: () => void;
  vote_received: (voterId: string) => void;
  voting_results: (data: {
    votes: Record<string, number>;
    eliminated: string;
    isImpostor: boolean;
  }) => void;
  deceiver_options: (options: string[]) => void;
  deceiver_result: (data: { correct: boolean; correctWord: string }) => void;
  round_result: (data: {
    winner: "citizens" | "impostor";
    scores: Record<string, number>;
    roundNumber: number;
    eliminatedPlayerName?: string;
    impostorName?: string;
  }) => void;
  game_over: (data: {
    finalScores: Record<string, number>;
    winner: string;
    impostorName: string;
  }) => void;
  game_aborted: (reason: string) => void;
  error: (message: string) => void;
  room_not_found: () => void;
  name_taken: () => void;
  not_host: () => void;
  countdown_tick: (remaining: number) => void;
}

export interface ClientToServerEvents {
  create_room: (data: { playerName: string; packId?: number }) => void;
  join_room: (data: { roomCode: string; playerName: string }) => void;
  update_settings: (settings: Partial<RoomSettings>) => void;
  start_game: () => void;
  submit_answer: (answer: string) => void;
  send_message: (message: string) => void;
  end_discussion: () => void;
  cast_vote: (targetId: string) => void;
  deceiver_guess: (guessedWord: string) => void;
  play_again: () => void;
  leave_room: () => void;
  reconnect: (data: { roomCode: string; playerName: string }) => void;
}
