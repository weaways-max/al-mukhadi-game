import type {
  Player,
  RoomState,
  RoomSettings,
  GamePhase,
  ChatMessage,
  QuestionPair,
} from "@contracts/types";
import { getRandomQuestion, getDefaultPack } from "./questions";

const ROOM_CODE_LENGTH = 6;
const MIN_PLAYERS = 3;

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

interface InternalRoom {
  code: string;
  hostId: string;
  players: Map<string, Player>;
  phase: GamePhase;
  settings: RoomSettings;
  currentRound: number;
  currentPair: QuestionPair | null;
  impostorId: string | null;
  answers: Map<string, string>;
  votes: Map<string, string>;
  chatMessages: ChatMessage[];
  eliminatedPlayerId: string | null;
  isImpostorCaught: boolean | null;
  deceiverGuess: string | null;
  deceiverGuessCorrect: boolean | null;
  correctWord: string | null;
  roundWinner: "citizens" | "impostor" | null;
  scores: Map<string, number>;
  timer: ReturnType<typeof setTimeout> | null;
  phaseEndTime: number;
  discussionEndCount: number;
}

export class RoomManager {
  private rooms: Map<string, InternalRoom> = new Map();
  private playerRooms: Map<string, string> = new Map(); // socketId -> roomCode

  createRoom(playerName: string, socketId: string, packId?: number): string {
    let code: string;
    do {
      code = generateRoomCode();
    } while (this.rooms.has(code));

    const defaultPack = getDefaultPack();
    const room: InternalRoom = {
      code,
      hostId: socketId,
      players: new Map(),
      phase: "LOBBY",
      settings: {
        packId: packId || defaultPack.id,
        maxPlayers: 12,
        winPoints: 50,
        writeTime: 60,
        chatTime: 180,
      },
      currentRound: 0,
      currentPair: null,
      impostorId: null,
      answers: new Map(),
      votes: new Map(),
      chatMessages: [],
      eliminatedPlayerId: null,
      isImpostorCaught: null,
      deceiverGuess: null,
      deceiverGuessCorrect: null,
      correctWord: null,
      roundWinner: null,
      scores: new Map(),
      timer: null,
      phaseEndTime: 0,
      discussionEndCount: 0,
    };

    const player = this.createPlayer(socketId, playerName, true);
    room.players.set(socketId, player);
    room.scores.set(socketId, 0);

    this.rooms.set(code, room);
    this.playerRooms.set(socketId, code);

    return code;
  }

  joinRoom(roomCode: string, playerName: string, socketId: string): { success: boolean; error?: string } {
    const room = this.rooms.get(roomCode.toUpperCase());
    if (!room) {
      return { success: false, error: "room_not_found" };
    }

    if (room.phase !== "LOBBY") {
      return { success: false, error: "game_in_progress" };
    }

    // Check name uniqueness
    for (const p of room.players.values()) {
      if (p.name === playerName && p.isConnected) {
        return { success: false, error: "name_taken" };
      }
    }

    if (room.players.size >= room.settings.maxPlayers) {
      return { success: false, error: "room_full" };
    }

    const player = this.createPlayer(socketId, playerName, false);
    room.players.set(socketId, player);
    if (!room.scores.has(socketId)) {
      room.scores.set(socketId, 0);
    }
    this.playerRooms.set(socketId, room.code);

    return { success: true };
  }

  private createPlayer(id: string, name: string, isHost: boolean): Player {
    const colors = ["#E94560", "#F39C12", "#27AE60", "#3498DB", "#9B59B6", "#E67E22", "#1ABC9C", "#F1C40F"];
    return {
      id,
      name,
      avatar: colors[Math.floor(Math.random() * colors.length)],
      isHost,
      isConnected: true,
      score: 0,
      hasSubmitted: false,
      hasVoted: false,
      hasClickedEndDiscussion: false,
    };
  }

  leaveRoom(socketId: string): string | null {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return null;

    const room = this.rooms.get(roomCode);
    if (!room) return null;

    const player = room.players.get(socketId);
    if (!player) return null;

    player.isConnected = false;
    this.playerRooms.delete(socketId);

    // If in lobby, remove immediately
    if (room.phase === "LOBBY") {
      room.players.delete(socketId);
      room.scores.delete(socketId);
      if (socketId === room.hostId && room.players.size > 0) {
        const newHost = room.players.values().next().value;
        if (newHost) {
          newHost.isHost = true;
          room.hostId = newHost.id;
        }
      }
      if (room.players.size === 0) {
        this.destroyRoom(roomCode);
      }
    }

    return roomCode;
  }

  reconnectPlayer(roomCode: string, playerName: string, socketId: string): { success: boolean; isHost?: boolean } {
    const room = this.rooms.get(roomCode.toUpperCase());
    if (!room) return { success: false };

    // Find disconnected player with same name
    for (const [oldId, player] of room.players.entries()) {
      if (player.name === playerName && !player.isConnected) {
        // Transfer player data to new socket
        const updatedPlayer = { ...player, id: socketId, isConnected: true };
        room.players.delete(oldId);
        room.players.set(socketId, updatedPlayer);
        this.playerRooms.set(socketId, room.code);

        if (oldId === room.hostId) {
          room.hostId = socketId;
          updatedPlayer.isHost = true;
        }

        return { success: true, isHost: updatedPlayer.isHost };
      }
    }

    return { success: false };
  }

  private destroyRoom(roomCode: string) {
    const room = this.rooms.get(roomCode);
    if (room && room.timer) {
      clearTimeout(room.timer);
    }
    for (const socketId of room?.players.keys() || []) {
      this.playerRooms.delete(socketId);
    }
    this.rooms.delete(roomCode);
  }

  updateSettings(socketId: string, settings: Partial<RoomSettings>): boolean {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return false;
    const room = this.rooms.get(roomCode);
    if (!room || room.hostId !== socketId) return false;

    room.settings = { ...room.settings, ...settings };
    return true;
  }

  startGame(socketId: string): { success: boolean; error?: string } {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return { success: false, error: "not_in_room" };
    const room = this.rooms.get(roomCode);
    if (!room) return { success: false, error: "room_not_found" };
    if (room.hostId !== socketId) return { success: false, error: "not_host" };

    const connectedPlayers = Array.from(room.players.values()).filter(p => p.isConnected);
    if (connectedPlayers.length < MIN_PLAYERS) {
      return { success: false, error: "not_enough_players" };
    }

    // Reset game state
    room.currentRound = 1;
    room.scores = new Map();
    for (const p of room.players.values()) {
      room.scores.set(p.id, 0);
      p.score = 0;
    }

    this.startNewRound(room);
    return { success: true };
  }

  private startNewRound(room: InternalRoom) {
    // Reset round state
    room.answers = new Map();
    room.votes = new Map();
    room.chatMessages = [];
    room.eliminatedPlayerId = null;
    room.isImpostorCaught = null;
    room.deceiverGuess = null;
    room.deceiverGuessCorrect = null;
    room.correctWord = null;
    room.roundWinner = null;
    room.discussionEndCount = 0;

    for (const p of room.players.values()) {
      p.hasSubmitted = false;
      p.answer = undefined;
      p.hasVoted = false;
      p.votedFor = undefined;
      p.hasClickedEndDiscussion = false;
      p.role = undefined;
    }

    // Pick random impostor from connected players
    const connectedPlayers = Array.from(room.players.values()).filter(p => p.isConnected);
    const impostorIndex = Math.floor(Math.random() * connectedPlayers.length);
    const impostor = connectedPlayers[impostorIndex];
    room.impostorId = impostor.id;
    impostor.role = "impostor";

    for (const p of connectedPlayers) {
      if (p.id !== impostor.id) {
        p.role = "citizen";
      }
    }

    // Get question pair
    room.currentPair = getRandomQuestion(room.settings.packId);
    room.correctWord = room.currentPair.mainWord;

    this.setPhase(room, "WRITING");
    this.startTimer(room, room.settings.writeTime * 1000, () => {
      this.handleWritingTimeout(room);
    });
  }

  private setPhase(room: InternalRoom, phase: GamePhase) {
    room.phase = phase;
  }

  private startTimer(room: InternalRoom, duration: number, callback: () => void) {
    if (room.timer) clearTimeout(room.timer);
    room.phaseEndTime = Date.now() + duration;
    room.timer = setTimeout(callback, duration);
  }

  private clearTimer(room: InternalRoom) {
    if (room.timer) {
      clearTimeout(room.timer);
      room.timer = null;
    }
  }

  getWordForPlayer(socketId: string): { word: string; role: "citizen" | "impostor" } | null {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return null;
    const room = this.rooms.get(roomCode);
    if (!room || !room.currentPair) return null;

    const player = room.players.get(socketId);
    if (!player || !player.role) return null;

    if (player.role === "impostor") {
      return { word: room.currentPair.impostorWord, role: "impostor" };
    }
    return { word: room.currentPair.mainWord, role: "citizen" };
  }

  submitAnswer(socketId: string, answer: string): { allSubmitted: boolean; playerId: string } | null {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return null;
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== "WRITING") return null;

    const player = room.players.get(socketId);
    if (!player || !player.isConnected) return null;

    room.answers.set(socketId, answer);
    player.hasSubmitted = true;
    player.answer = answer;

    const connectedPlayers = Array.from(room.players.values()).filter(p => p.isConnected);
    const allSubmitted = connectedPlayers.every(p => p.hasSubmitted);

    if (allSubmitted) {
      this.clearTimer(room);
      this.transitionToReveal(room);
    }

    return { allSubmitted, playerId: socketId };
  }

  private handleWritingTimeout(room: InternalRoom) {
    // Auto-submit empty answers for non-submitted players
    for (const p of room.players.values()) {
      if (p.isConnected && !p.hasSubmitted) {
        room.answers.set(p.id, "");
        p.hasSubmitted = true;
        p.answer = "";
      }
    }
    this.transitionToReveal(room);
  }

  private transitionToReveal(room: InternalRoom) {
    this.setPhase(room, "REVEAL");
    // Auto transition to CHAT after 3 seconds
    setTimeout(() => {
      this.setPhase(room, "CHAT");
      this.startTimer(room, room.settings.chatTime * 1000, () => {
        this.transitionToVoting(room);
      });
    }, 3000);
  }

  addChatMessage(socketId: string, message: string): ChatMessage | null {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return null;
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== "CHAT") return null;

    const player = room.players.get(socketId);
    if (!player) return null;

    const msg: ChatMessage = {
      playerId: socketId,
      playerName: player.name,
      message,
      timestamp: Date.now(),
    };
    room.chatMessages.push(msg);
    return msg;
  }

  endDiscussion(socketId: string): { allClicked: boolean } | null {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return null;
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== "CHAT") return null;

    const player = room.players.get(socketId);
    if (!player || player.hasClickedEndDiscussion) return null;

    player.hasClickedEndDiscussion = true;
    room.discussionEndCount++;

    const connectedPlayers = Array.from(room.players.values()).filter(p => p.isConnected);
    const allClicked = room.discussionEndCount >= connectedPlayers.length;

    if (allClicked) {
      this.clearTimer(room);
      this.transitionToVoting(room);
    }

    return { allClicked };
  }

  private transitionToVoting(room: InternalRoom) {
    this.setPhase(room, "VOTING");
    // Voting timer: 60 seconds
    this.startTimer(room, 60000, () => {
      this.handleVotingTimeout(room);
    });
  }

  castVote(voterId: string, targetId: string): { allVoted: boolean } | null {
    const roomCode = this.playerRooms.get(voterId);
    if (!roomCode) return null;
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== "VOTING") return null;

    const voter = room.players.get(voterId);
    if (!voter || voter.hasVoted || voterId === targetId) return null;

    room.votes.set(voterId, targetId);
    voter.hasVoted = true;
    voter.votedFor = targetId;

    const connectedPlayers = Array.from(room.players.values()).filter(p => p.isConnected);
    const allVoted = connectedPlayers.every(p => !p.isConnected || p.hasVoted);

    if (allVoted) {
      this.clearTimer(room);
      this.processVotingResults(room);
    }

    return { allVoted };
  }

  private handleVotingTimeout(room: InternalRoom) {
    // Process votes with whatever we have
    this.processVotingResults(room);
  }

  private processVotingResults(room: InternalRoom) {
    // Count votes
    const voteCounts: Record<string, number> = {};
    for (const [voterId, targetId] of room.votes.entries()) {
      voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
    }

    // Find player with most votes
    let maxVotes = -1;
    let eliminated: string | null = null;
    for (const [playerId, count] of Object.entries(voteCounts)) {
      if (count > maxVotes) {
        maxVotes = count;
        eliminated = playerId;
      }
    }

    // If no votes, pick random player
    if (!eliminated) {
      const connected = Array.from(room.players.values()).filter(p => p.isConnected);
      eliminated = connected[Math.floor(Math.random() * connected.length)]?.id || "";
    }

    room.eliminatedPlayerId = eliminated;
    const isImpostor = eliminated === room.impostorId;
    room.isImpostorCaught = isImpostor;

    if (isImpostor) {
      // Impostor caught - go to last chance
      this.setPhase(room, "DECEIVER_CHANCE");
      this.startTimer(room, 30000, () => {
        // Auto-wrong guess on timeout
        this.processDeceiverGuess(room, "");
      });
    } else {
      // Impostor escaped - citizens lose this round
      room.roundWinner = "impostor";
      this.awardPoints(room, "impostor");
      this.setPhase(room, "ROUND_END");
      this.checkGameEnd(room);
    }
  }

  getDeceiverOptions(socketId: string): string[] | null {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return null;
    const room = this.rooms.get(roomCode);
    if (!room || !room.currentPair) return null;

    const options = [
      room.currentPair.mainWord,
      ...room.currentPair.distractors,
    ];
    // Shuffle
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return options;
  }

  submitDeceiverGuess(socketId: string, guessedWord: string): boolean {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return false;
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== "DECEIVER_CHANCE") return false;
    if (socketId !== room.impostorId) return false;

    this.clearTimer(room);
    this.processDeceiverGuess(room, guessedWord);
    return true;
  }

  private processDeceiverGuess(room: InternalRoom, guessedWord: string) {
    const correct = guessedWord === room.currentPair?.mainWord;
    room.deceiverGuess = guessedWord;
    room.deceiverGuessCorrect = correct;

    if (correct) {
      room.roundWinner = "impostor";
      this.awardPoints(room, "impostor_deceiver_correct");
    } else {
      room.roundWinner = "citizens";
      this.awardPoints(room, "citizens");
    }

    this.setPhase(room, "ROUND_END");
    this.checkGameEnd(room);
  }

  private awardPoints(room: InternalRoom, winner: "citizens" | "impostor" | "impostor_deceiver_correct") {
    for (const [playerId, player] of room.players.entries()) {
      let points = 0;
      if (winner === "citizens" && player.role === "citizen") {
        points = 10;
      } else if (winner === "impostor" && player.role === "impostor") {
        points = 15;
      } else if (winner === "impostor_deceiver_correct" && player.role === "impostor") {
        points = 20;
      }
      const currentScore = room.scores.get(playerId) || 0;
      room.scores.set(playerId, currentScore + points);
      player.score = currentScore + points;
    }
  }

  private checkGameEnd(room: InternalRoom) {
    // Check if anyone reached winPoints
    let winner: string | null = null;
    for (const [playerId, score] of room.scores.entries()) {
      if (score >= room.settings.winPoints) {
        winner = playerId;
        break;
      }
    }

    if (winner) {
      // Transition to game over after 5 seconds
      setTimeout(() => {
        this.setPhase(room, "GAME_OVER");
      }, 5000);
    } else {
      // Start next round after 5 seconds
      setTimeout(() => {
        room.currentRound++;
        this.startNewRound(room);
      }, 5000);
    }
  }

  playAgain(socketId: string): boolean {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return false;
    const room = this.rooms.get(roomCode);
    if (!room) return false;

    this.setPhase(room, "LOBBY");
    room.currentRound = 0;
    room.scores = new Map();
    room.answers = new Map();
    room.votes = new Map();
    room.chatMessages = [];
    for (const p of room.players.values()) {
      p.score = 0;
      p.role = undefined;
      p.hasSubmitted = false;
      p.hasVoted = false;
      p.hasClickedEndDiscussion = false;
    }
    return true;
  }

  getRoomState(socketId: string): RoomState | null {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return null;
    const room = this.rooms.get(roomCode);
    if (!room) return null;

    return this.buildRoomState(room);
  }

  private buildRoomState(room: InternalRoom): RoomState {
    const scores: Record<string, number> = {};
    for (const [id, score] of room.scores.entries()) {
      scores[id] = score;
    }

    const answers: Record<string, string> = {};
    for (const [id, answer] of room.answers.entries()) {
      answers[id] = answer;
    }

    const votes: Record<string, string> = {};
    for (const [voter, target] of room.votes.entries()) {
      votes[voter] = target;
    }

    const connectedCount = Array.from(room.players.values()).filter(p => p.isConnected).length;

    return {
      code: room.code,
      hostId: room.hostId,
      players: Array.from(room.players.values()),
      phase: room.phase,
      settings: room.settings,
      currentRound: room.currentRound,
      impostorId: room.impostorId || undefined,
      answers,
      votes,
      chatMessages: room.chatMessages,
      eliminatedPlayerId: room.eliminatedPlayerId || undefined,
      isImpostorCaught: room.isImpostorCaught ?? undefined,
      deceiverGuess: room.deceiverGuess || undefined,
      deceiverGuessCorrect: room.deceiverGuessCorrect ?? undefined,
      correctWord: room.correctWord || undefined,
      roundWinner: room.roundWinner || undefined,
      scores,
      countdown: Math.max(0, room.phaseEndTime - Date.now()),
    };
  }

  getRoomByCode(code: string): InternalRoom | undefined {
    return this.rooms.get(code.toUpperCase());
  }

  getPlayerRoomCode(socketId: string): string | undefined {
    return this.playerRooms.get(socketId);
  }

  handleDisconnect(socketId: string): { roomCode: string; shouldAbort: boolean } | null {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return null;

    const room = this.rooms.get(roomCode);
    if (!room) return null;

    const player = room.players.get(socketId);
    if (player) {
      player.isConnected = false;
    }

    this.playerRooms.delete(socketId);

    const connectedCount = Array.from(room.players.values()).filter(p => p.isConnected).length;
    const shouldAbort = connectedCount < MIN_PLAYERS && room.phase !== "LOBBY";

    if (connectedCount === 0) {
      this.destroyRoom(roomCode);
    }

    return { roomCode, shouldAbort };
  }

  getPublicRoomState(roomCode: string): RoomState | null {
    const room = this.rooms.get(roomCode.toUpperCase());
    if (!room) return null;
    return this.buildRoomState(room);
  }

  getTimeRemaining(socketId: string): number {
    const roomCode = this.playerRooms.get(socketId);
    if (!roomCode) return 0;
    const room = this.rooms.get(roomCode);
    if (!room) return 0;
    return Math.max(0, room.phaseEndTime - Date.now());
  }
}

export const roomManager = new RoomManager();
