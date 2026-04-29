// Online multiplayer via BroadcastChannel (same-device tabs) with a pluggable
// transport layer so a real WebSocket server can be swapped in later.
//
// Protocol messages:
//   host→all : STATE_SYNC  { state }
//   peer→host: PLAYER_JOIN { name, peerId }
//   peer→host: VOTE_CAST   { voterId, targetId }
//   host→all : KICK        { peerId }

const CHANNEL_NAME = 'ko_ho_impostor_v1';

function makeRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

// ─── Transport ────────────────────────────────────────────────────────────────
// Wraps BroadcastChannel so the API matches a WebSocket shape.
class BroadcastTransport {
  constructor(onMessage) {
    this._ch = new BroadcastChannel(CHANNEL_NAME);
    this._ch.onmessage = (e) => onMessage(e.data);
  }

  send(msg) {
    this._ch.postMessage(msg);
  }

  close() {
    this._ch.close();
  }
}

// ─── Room Manager ─────────────────────────────────────────────────────────────
class RoomManager {
  constructor() {
    this._transport = null;
    this._listeners = {};
    this.roomCode = null;
    this.isHost = false;
    this.peerId = crypto.randomUUID();
  }

  on(type, fn) {
    this._listeners[type] = fn;
  }

  _dispatch(msg) {
    const fn = this._listeners[msg.type];
    if (fn) fn(msg);
  }

  _connect() {
    this._transport = new BroadcastTransport((msg) => {
      // Only handle messages for our room
      if (msg.roomCode !== this.roomCode) return;
      // Don't handle own messages as host (we originate them)
      if (this.isHost && msg.from === this.peerId) return;
      this._dispatch(msg);
    });
  }

  send(type, payload = {}) {
    if (!this._transport) return;
    this._transport.send({ type, roomCode: this.roomCode, from: this.peerId, ...payload });
  }

  // Host creates room
  createRoom() {
    this.roomCode = makeRoomCode();
    this.isHost = true;
    this._connect();
    return this.roomCode;
  }

  // Peer joins room
  joinRoom(code) {
    this.roomCode = code.toUpperCase().trim();
    this.isHost = false;
    this._connect();
    // Announce arrival
    this.send('PLAYER_PING', { peerId: this.peerId });
  }

  // Host broadcasts full game state to all peers
  broadcastState(state) {
    this.send('STATE_SYNC', { state });
  }

  disconnect() {
    if (this._transport) {
      this._transport.close();
      this._transport = null;
    }
    this.roomCode = null;
    this.isHost = false;
  }
}

export const roomManager = new RoomManager();
export { makeRoomCode };
