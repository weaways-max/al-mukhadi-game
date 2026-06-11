import type { Plugin } from "vite";
import type { Server as HttpServer } from "http";

export function socketIOPlugin(): Plugin {
  return {
    name: "socket-io-plugin",
    configureServer(server) {
      server.httpServer?.once("listening", () => {
        if (server.httpServer) {
          import("./socket").then(({ initSocketIO }) => {
            initSocketIO(server.httpServer as HttpServer);
            console.log("Socket.IO initialized on dev server");
          });
        }
      });
    },
  };
}
