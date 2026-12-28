// Lightweight adapter for a local game server on the same Wi-Fi.
class Events {
  listeners = new Map();
  on(event, callback) {
    this.listeners.set(event, callback);
  }
  emit(event, arg) {
    this.listeners.get(event)?.(arg);
  }
}
class Link extends Events {
  constructor(peer, id, job) {
    super();
    this.id = id;
    this.metadata = { job };
    this.dataChannel = peer.socket;
    peer.links.set(id, this);
  }
  send(data) {
    if (this.open && this.dataChannel.readyState === 1)
      this.dataChannel.send(JSON.stringify({ to: this.id, data }));
  }
  close() {
    if (!this.open) return;
    this.open = false;
    if (this.dataChannel.readyState === 1)
      this.dataChannel.send(JSON.stringify({ to: this.id, leave: true }));
    this.emit("close");
  }
}
export class LanPeer extends Events {
  links = new Map();
  constructor(id) {
    super();
    const socket = (this.socket = new WebSocket(
      (location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/team",
    ));
    socket.onopen = () => socket.send(JSON.stringify({ id }));
    socket.onclose = () => {
      for (const link of this.links.values())
        if (link.open) {
          link.open = false;
          link.emit("close");
        }
      this.emit("disconnected");
    };
    socket.onmessage = ({ data }) => {
      const msg = JSON.parse(data);
      if (msg.ready) return this.emit("open");
      if (msg.error) return this.emit("error");
      let link = this.links.get(msg.from);
      if (msg.join) {
        link = new Link(this, msg.from, msg.job);
        this.emit("connection", link);
      }
      if (!link) return;
      if (msg.join || msg.accept) {
        link.open = true;
        link.emit("open");
      } else if (msg.leave) {
        link.open = false;
        this.links.delete(msg.from);
        link.emit("close");
      } else if (link.open) link.emit("data", msg.data);
    };
  }
  connect(id, options) {
    const link = new Link(this, id, options.metadata.job);
    this.socket.send(JSON.stringify({ join: id, job: options.metadata.job }));
    return link;
  }
  destroy() {
    this.socket.close();
  }
}
