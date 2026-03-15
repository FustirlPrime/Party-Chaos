// P2P Networking via PeerJS
import Peer from 'peerjs';
import { generateRoomCode } from '../utils/helpers.js';

const PEER_CONFIG = {
  debug: 0,
  config: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
    ]
  }
};

export class Network {
  constructor() {
    this.peer = null;
    this.connections = new Map(); // peerId -> connection
    this.isHost = false;
    this.roomCode = '';
    this.playerId = '';
    this.onMessage = null;
    this.onPlayerJoin = null;
    this.onPlayerLeave = null;
    this.onError = null;
    this.onConnected = null;
  }

  // Host creates a room
  async createRoom() {
    this.isHost = true;
    this.roomCode = generateRoomCode();
    const peerId = `party-chaos-${this.roomCode}`;

    return new Promise((resolve, reject) => {
      this.peer = new Peer(peerId, PEER_CONFIG);

      this.peer.on('open', (id) => {
        this.playerId = id;
        // Listen for incoming connections
        this.peer.on('connection', (conn) => this._handleIncoming(conn));
        resolve(this.roomCode);
      });

      this.peer.on('error', (err) => {
        if (err.type === 'unavailable-id') {
          // Room code collision, try again
          this.roomCode = generateRoomCode();
          this.peer.destroy();
          this.createRoom().then(resolve).catch(reject);
        } else {
          if (this.onError) this.onError(err);
          reject(err);
        }
      });
    });
  }

  // Client joins a room
  async joinRoom(roomCode) {
    this.isHost = false;
    this.roomCode = roomCode.toUpperCase().trim();
    const hostId = `party-chaos-${this.roomCode}`;

    return new Promise((resolve, reject) => {
      this.peer = new Peer(undefined, PEER_CONFIG);

      this.peer.on('open', (id) => {
        this.playerId = id;
        const conn = this.peer.connect(hostId, { reliable: true });

        conn.on('open', () => {
          this.connections.set(hostId, conn);
          this._setupConnection(conn);
          resolve();
        });

        conn.on('error', (err) => {
          if (this.onError) this.onError(err);
          reject(err);
        });
      });

      this.peer.on('error', (err) => {
        if (this.onError) this.onError(err);
        reject(err);
      });

      // Timeout
      setTimeout(() => reject(new Error('Connection timed out')), 15000);
    });
  }

  _handleIncoming(conn) {
    conn.on('open', () => {
      this.connections.set(conn.peer, conn);
      this._setupConnection(conn);
      if (this.onPlayerJoin) this.onPlayerJoin(conn.peer);
    });
  }

  _setupConnection(conn) {
    conn.on('data', (data) => {
      if (this.onMessage) this.onMessage(conn.peer, data);
    });

    conn.on('close', () => {
      this.connections.delete(conn.peer);
      if (this.onPlayerLeave) this.onPlayerLeave(conn.peer);
    });

    conn.on('error', (err) => {
      console.warn('Connection error:', err);
      this.connections.delete(conn.peer);
      if (this.onPlayerLeave) this.onPlayerLeave(conn.peer);
    });
  }

  // Send to specific peer
  sendTo(peerId, data) {
    const conn = this.connections.get(peerId);
    if (conn && conn.open) {
      conn.send(data);
    }
  }

  // Send to host (from client)
  sendToHost(data) {
    if (this.isHost) {
      // If we're the host, handle locally
      if (this.onMessage) this.onMessage(this.playerId, data);
    } else {
      const hostId = `party-chaos-${this.roomCode}`;
      this.sendTo(hostId, data);
    }
  }

  // Host broadcasts to all clients
  broadcast(data, excludePeerId = null) {
    if (!this.isHost) return;
    for (const [peerId, conn] of this.connections) {
      if (peerId !== excludePeerId && conn.open) {
        conn.send(data);
      }
    }
  }

  // Broadcast and also handle locally for host
  broadcastAll(data) {
    this.broadcast(data);
    // Also deliver to self if host
    if (this.isHost && this.onMessage) {
      this.onMessage(this.playerId, data);
    }
  }

  getInviteLink() {
    return `${window.location.origin}${window.location.pathname}?room=${this.roomCode}`;
  }

  getPeerCount() {
    return this.connections.size;
  }

  destroy() {
    for (const conn of this.connections.values()) {
      conn.close();
    }
    this.connections.clear();
    if (this.peer) {
      this.peer.destroy();
      this.peer = null;
    }
  }
}
