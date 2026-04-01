import { io } from "socket.io-client";

class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;

    // ✅ Hardcoded VM backend URL
    this.url = "http://34.93.59.2:5000";
  }

  connect(token) {
    if (this.socket?.connected) return;

    this.socket = io(this.url, {
      auth: {
        token,
      },
      transports: ["websocket"], // better for production
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      timeout: 20000,
    });

    this.socket.on("connect", () => {
      console.log("✅ Socket connected:", this.socket.id);
      this.connected = true;
    });

    this.socket.on("disconnect", (reason) => {
      console.warn("❌ Socket disconnected:", reason);
      this.connected = false;
    });

    this.socket.on("connect_error", (error) => {
      console.error("⚠️ Socket connection error:", error.message);
    });

    this.socket.on("reconnect_attempt", (attempt) => {
      console.log("🔄 Reconnect attempt:", attempt);
    });

    this.socket.on("reconnect", (attemptNumber) => {
      console.log("✅ Reconnected after", attemptNumber, "attempts");
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
    }
  }

  // Rooms
  joinProject(projectId) {
    if (this.socket && projectId) {
      this.socket.emit("join-project", projectId);
    }
  }

  leaveProject(projectId) {
    if (this.socket && projectId) {
      this.socket.emit("leave-project", projectId);
    }
  }

  // Messaging
  sendTeamMessage(projectId, message) {
    this.socket?.emit("team-message", { projectId, message });
  }

  sendClientMessage(projectId, message) {
    this.socket?.emit("client-message", { projectId, message });
  }

  // Listeners
  onTeamMessage(callback) {
    this.socket?.on("new-team-message", callback);
  }

  onClientMessage(callback) {
    this.socket?.on("new-client-message", callback);
  }

  onIssueUpdate(callback) {
    this.socket?.on("issue-updated", callback);
  }

  // Generic
  on(event, callback) {
    this.socket?.on(event, callback);
  }

  off(event, callback) {
    this.socket?.off(event, callback);
  }

  emit(event, data) {
    this.socket?.emit(event, data);
  }

  isConnected() {
    return this.connected && this.socket?.connected;
  }
}

const socketService = new SocketService();
export default socketService;