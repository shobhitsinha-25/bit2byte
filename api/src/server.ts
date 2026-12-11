
import { createServer } from "node:http";
import "./config/env.js";
import app from "./app.js";
import { initializeSocket } from "./config/socket.js";

const PORT = Number(process.env.PORT) || 5000;

// Create an HTTP server using the existing Express app.
const httpServer = createServer(app);

// Attach Socket.IO to the same HTTP server.
initializeSocket(httpServer);

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
