import { Server as HttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import type {
  ServerToClientEvents,
  ClientToServerEvents,
} from "@contracts/types";
import { roomManager } from "../game/RoomManager";

let io: SocketIOServer<ClientToServerEvents, ServerToClientEvents> | null = null;

export function getIO() {
  if (!io) throw new Error("Socket.IO not initialized");
  return io;
}

export function initSocketIO(server: HttpServer) {
  io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents>(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
  });

  io.on("connection", (socket) => {
    console.log(`Player connected: ${socket.id}`);

    // Create room
    socket.on("create_room", (data) => {
      try {
        const roomCode = roomManager.createRoom(data.playerName, socket.id, data.packId);
        socket.join(roomCode);
        const state = roomManager.getRoomState(socket.id);
        if (state) {
          socket.emit("room_state", state);
        }
        console.log(`Room created: ${roomCode} by ${data.playerName}`);
      } catch (err) {
        console.error("create_room error:", err);
        socket.emit("error", "Failed to create room");
      }
    });

    // Join room
    socket.on("join_room", (data) => {
      try {
        const result = roomManager.joinRoom(data.roomCode, data.playerName, socket.id);
        if (!result.success) {
          if (result.error === "room_not_found") socket.emit("room_not_found");
          else if (result.error === "name_taken") socket.emit("name_taken");
          else if (result.error === "room_full") socket.emit("error", "الغرفة ممتلئة");
          else if (result.error === "game_in_progress") socket.emit("error", "اللعبة جارية بالفعل");
          else socket.emit("error", result.error || "Failed to join room");
          return;
        }

        const roomCode = data.roomCode.toUpperCase();
        socket.join(roomCode);

        // Notify other players
        const room = roomManager.getRoomByCode(roomCode);
        if (room) {
          const newPlayer = room.players.get(socket.id);
          if (newPlayer) {
            socket.to(roomCode).emit("player_joined", newPlayer);
          }
        }

        const state = roomManager.getRoomState(socket.id);
        if (state) {
          socket.emit("room_state", state);
        }
        console.log(`${data.playerName} joined room ${roomCode}`);
      } catch (err) {
        console.error("join_room error:", err);
        socket.emit("error", "Failed to join room");
      }
    });

    // Update settings
    socket.on("update_settings", (settings) => {
      try {
        const success = roomManager.updateSettings(socket.id, settings);
        if (success) {
          const roomCode = roomManager.getPlayerRoomCode(socket.id);
          if (roomCode) {
            const room = roomManager.getRoomByCode(roomCode);
            if (room) {
              io?.to(roomCode).emit("settings_updated", room.settings);
            }
          }
        }
      } catch (err) {
        console.error("update_settings error:", err);
      }
    });

    // Start game
    socket.on("start_game", () => {
      try {
        const result = roomManager.startGame(socket.id);
        if (!result.success) {
          if (result.error === "not_host") socket.emit("not_host");
          else socket.emit("error", result.error || "Failed to start game");
          return;
        }

        const roomCode = roomManager.getPlayerRoomCode(socket.id);
        if (!roomCode) return;

        // Notify all players game is starting
        io?.to(roomCode).emit("game_starting");

        // Send each player their secret word
        const room = roomManager.getRoomByCode(roomCode);
        if (!room) return;

        for (const [playerId] of room.players) {
          const wordData = roomManager.getWordForPlayer(playerId);
          if (wordData) {
            io?.to(playerId).emit("your_word", wordData);
          }
        }

        // Send updated room state
        const state = roomManager.getPublicRoomState(roomCode);
        if (state) {
          io?.to(roomCode).emit("room_state", state);
        }

        console.log(`Game started in room ${roomCode}`);
      } catch (err) {
        console.error("start_game error:", err);
        socket.emit("error", "Failed to start game");
      }
    });

    // Submit answer
    socket.on("submit_answer", (answer) => {
      try {
        const result = roomManager.submitAnswer(socket.id, answer);
        if (!result) return;

        const roomCode = roomManager.getPlayerRoomCode(socket.id);
        if (!roomCode) return;

        io?.to(roomCode).emit("player_ready", result.playerId);

        if (result.allSubmitted) {
          // Transition to reveal phase
          const state = roomManager.getPublicRoomState(roomCode);
          if (state) {
            io?.to(roomCode).emit("room_state", state);
          }
        }
      } catch (err) {
        console.error("submit_answer error:", err);
      }
    });

    // Send chat message
    socket.on("send_message", (message) => {
      try {
        const msg = roomManager.addChatMessage(socket.id, message);
        if (!msg) return;

        const roomCode = roomManager.getPlayerRoomCode(socket.id);
        if (!roomCode) return;

        io?.to(roomCode).emit("chat_message", msg);
      } catch (err) {
        console.error("send_message error:", err);
      }
    });

    // End discussion
    socket.on("end_discussion", () => {
      try {
        const result = roomManager.endDiscussion(socket.id);
        if (!result) return;

        const roomCode = roomManager.getPlayerRoomCode(socket.id);
        if (!roomCode) return;

        if (result.allClicked) {
          const state = roomManager.getPublicRoomState(roomCode);
          if (state) {
            io?.to(roomCode).emit("room_state", state);
          }
        }
      } catch (err) {
        console.error("end_discussion error:", err);
      }
    });

    // Cast vote
    socket.on("cast_vote", (targetId) => {
      try {
        const result = roomManager.castVote(socket.id, targetId);
        if (!result) return;

        const roomCode = roomManager.getPlayerRoomCode(socket.id);
        if (!roomCode) return;

        io?.to(roomCode).emit("vote_received", socket.id);

        if (result.allVoted) {
          // Process voting results
          const room = roomManager.getRoomByCode(roomCode);
          if (!room) return;

          // Small delay for dramatic effect
          setTimeout(() => {
            const state = roomManager.getPublicRoomState(roomCode);
            if (state && state.eliminatedPlayerId) {
              // Emit voting results
              const voteCounts: Record<string, number> = {};
              for (const [voter, target] of Object.entries(state.votes)) {
                voteCounts[target] = (voteCounts[target] || 0) + 1;
              }

              io?.to(roomCode).emit("voting_results", {
                votes: voteCounts,
                eliminated: state.eliminatedPlayerId,
                isImpostor: state.isImpostorCaught || false,
              });

              if (state.isImpostorCaught) {
                // Send deceiver options to impostor
                const options = roomManager.getDeceiverOptions(state.impostorId || "");
                if (options && state.impostorId) {
                  io?.to(state.impostorId).emit("deceiver_options", options);
                }
              }

              // Send updated state
              const updatedState = roomManager.getPublicRoomState(roomCode);
              if (updatedState) {
                io?.to(roomCode).emit("room_state", updatedState);
              }
            }
          }, 1000);
        }
      } catch (err) {
        console.error("cast_vote error:", err);
      }
    });

    // Deceiver guess
    socket.on("deceiver_guess", (guessedWord) => {
      try {
        const success = roomManager.submitDeceiverGuess(socket.id, guessedWord);
        if (!success) return;

        const roomCode = roomManager.getPlayerRoomCode(socket.id);
        if (!roomCode) return;

        const room = roomManager.getRoomByCode(roomCode);
        if (!room || !room.currentPair) return;

        io?.to(socket.id).emit("deceiver_result", {
          correct: room.deceiverGuessCorrect || false,
          correctWord: room.currentPair.mainWord,
        });

        // Broadcast round result to all
        setTimeout(() => {
          const state = roomManager.getPublicRoomState(roomCode);
          if (state) {
            io?.to(roomCode).emit("room_state", state);

            if (state.phase === "GAME_OVER") {
              // Find winner (highest score)
              let winnerId = "";
              let winnerName = "";
              let maxScore = -1;
              for (const p of state.players) {
                if (p.score > maxScore) {
                  maxScore = p.score;
                  winnerId = p.id;
                  winnerName = p.name;
                }
              }
              const impostor = state.players.find(p => p.id === state.impostorId);
              io?.to(roomCode).emit("game_over", {
                finalScores: state.scores,
                winner: winnerName,
                impostorName: impostor?.name || "",
              });
            } else if (state.phase === "ROUND_END" && state.roundWinner) {
              const eliminatedPlayer = state.players.find(p => p.id === state.eliminatedPlayerId);
              const impostor = state.players.find(p => p.id === state.impostorId);
              io?.to(roomCode).emit("round_result", {
                winner: state.roundWinner,
                scores: state.scores,
                roundNumber: state.currentRound,
                eliminatedPlayerName: eliminatedPlayer?.name,
                impostorName: impostor?.name,
              });
            }
          }
        }, 500);
      } catch (err) {
        console.error("deceiver_guess error:", err);
      }
    });

    // Play again
    socket.on("play_again", () => {
      try {
        roomManager.playAgain(socket.id);
        const roomCode = roomManager.getPlayerRoomCode(socket.id);
        if (!roomCode) return;

        const state = roomManager.getPublicRoomState(roomCode);
        if (state) {
          io?.to(roomCode).emit("room_state", state);
        }
      } catch (err) {
        console.error("play_again error:", err);
      }
    });

    // Reconnect
    socket.on("reconnect", (data) => {
      try {
        const result = roomManager.reconnectPlayer(data.roomCode, data.playerName, socket.id);
        if (result.success) {
          socket.join(data.roomCode.toUpperCase());
          const state = roomManager.getRoomState(socket.id);
          if (state) {
            socket.emit("room_state", state);
          }
        }
      } catch (err) {
        console.error("reconnect error:", err);
      }
    });

    // Leave room
    socket.on("leave_room", () => {
      try {
        const roomCode = roomManager.leaveRoom(socket.id);
        if (roomCode) {
          socket.leave(roomCode);
          io?.to(roomCode).emit("player_left", socket.id);

          // Send updated state
          const state = roomManager.getPublicRoomState(roomCode);
          if (state) {
            io?.to(roomCode).emit("room_state", state);
          }
        }
      } catch (err) {
        console.error("leave_room error:", err);
      }
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log(`Player disconnected: ${socket.id}`);
      try {
        const result = roomManager.handleDisconnect(socket.id);
        if (result) {
          socket.leave(result.roomCode);
          io?.to(result.roomCode).emit("player_left", socket.id);

          if (result.shouldAbort) {
            io?.to(result.roomCode).emit("game_aborted", "انقطع اتصال أحد اللاعبين. اللعبة ملغاة.");
          } else {
            const state = roomManager.getPublicRoomState(result.roomCode);
            if (state) {
              io?.to(result.roomCode).emit("room_state", state);
            }
          }
        }
      } catch (err) {
        console.error("disconnect error:", err);
      }
    });
  });

  return io;
}
