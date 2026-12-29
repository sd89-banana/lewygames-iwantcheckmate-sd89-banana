// sync.js (safe fallback + PeerJS)
window.GameSync = (() => {
  const handlers = new Set();
  const queue = [];
  let conn = null;

  function emit(msg) {
    for (const fn of handlers) fn(msg);
  }

  function send(type, payload = {}) {
    const msg = { type, payload, ts: Date.now() };
    if (conn && conn.open) conn.send(msg);
    else queue.push(msg);
  }

  function onMessage(fn) {
    handlers.add(fn);
  }

  try {
    if (typeof Peer === "undefined") throw new Error("PeerJS not loaded");

    const params = new URLSearchParams(window.location.search);
    const room = (params.get("room") || "default-lewy-room").replace(/[^a-zA-Z0-9_-]/g, "");
    const isAdmin = Boolean(window.IS_ADMIN);
    const peer = new Peer(isAdmin ? `lewy-host-${room}` : undefined);

    const attach = (active) => {
      conn = active;
      conn.on("open", () => {
        while (queue.length) conn.send(queue.shift());
      });
      conn.on("data", emit);
    };

    peer.on("open", () => {
      if (!isAdmin) attach(peer.connect(`lewy-host-${room}`, { reliable: true }));
    });
    peer.on("connection", attach);
    peer.on("error", (err) => console.warn("PeerJS error:", err));
  } catch (err) {
    console.warn("Sync fallback (BroadcastChannel):", err);
    const bc = new BroadcastChannel("evil-lewy-chess");
    bc.onmessage = (e) => emit(e.data);
    window.GameSync = {
      send: (type, payload = {}) => bc.postMessage({ type, payload, ts: Date.now() }),
      onMessage
    };
    return window.GameSync;
  }

  return { send, onMessage };
})();