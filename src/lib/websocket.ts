import { config } from "./config";
import { storage } from "./storage";
import { IncomingMessage, OutgoingMessage } from "./types";

type MessageHandler = (message: IncomingMessage) => void;
type StatusHandler = () => void;

interface Handlers {
	onMessage: MessageHandler;
	onReconnecting?: StatusHandler;
	onClose?: StatusHandler;
	onRoomMissing?: StatusHandler;
	onError?: StatusHandler;
}

export class WebSocketService {
	private socket: WebSocket | null = null;
	private heartbeat: ReturnType<typeof setInterval> | null = null;
	private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
	private joinTimer: ReturnType<typeof setTimeout> | null = null;
	private pongTimer: ReturnType<typeof setTimeout> | null = null;
	/** Older servers never answer heartbeats, so silence only means something once one has been answered. */
	private answersHeartbeats = false;
	private reconnectAttempts = 0;
	private roomId: string | null = null;
	private displayName = "";
	private sittingOut = false;
	private handlers: Required<Handlers> = {
		onMessage: () => {},
		onReconnecting: () => {},
		onClose: () => {},
		onRoomMissing: () => {},
		onError: () => {},
	};
	private closedByUser = false;

	/** Sent with every join, so that a reconnect does not deal someone back in. */
	setSittingOut(sittingOut: boolean): void {
		this.sittingOut = sittingOut;
	}

	connect(roomId: string, displayName: string, handlers: Handlers): void {
		this.roomId = roomId;
		this.displayName = displayName;
		this.handlers = {
			onMessage: handlers.onMessage,
			onReconnecting: handlers.onReconnecting ?? (() => {}),
			onClose: handlers.onClose ?? (() => {}),
			onRoomMissing: handlers.onRoomMissing ?? (() => {}),
			onError: handlers.onError ?? (() => {}),
		};
		this.closedByUser = false;
		this.reconnectAttempts = 0;
		this.addWindowListeners();
		this.open();
	}

	/** Returns false when there is no open connection to send on. */
	send(message: OutgoingMessage): boolean {
		if (this.socket?.readyState !== WebSocket.OPEN) return false;
		this.socket.send(JSON.stringify(message));
		return true;
	}

	disconnect(): void {
		this.closedByUser = true;
		this.clearReconnectTimer();
		this.removeWindowListeners();
		this.dropSocket();
		this.roomId = null;
	}

	/**
	 * Replaces a connection that has stopped working. After sleep or a network change a socket can look
	 * open for minutes while nothing gets through, and closing it can take as long, so it is abandoned.
	 */
	replaceConnection(): void {
		if (this.closedByUser || !this.roomId) return;
		this.dropSocket();
		this.scheduleReconnect();
	}

	private dropSocket(): void {
		this.stopHeartbeat();
		this.clearJoinTimer();
		const socket = this.socket;
		this.socket = null;
		socket?.close();
	}

	private join(): void {
		this.send({
			action: "join",
			roomId: this.roomId ?? "",
			displayName: this.displayName,
			userId: storage.getUserUUID(),
			sittingOut: this.sittingOut,
		});
		this.expectState();
	}

	/** A connection that never gets the room state back is as good as closed. */
	private expectState(): void {
		this.clearJoinTimer();
		this.joinTimer = setTimeout(() => this.replaceConnection(), config.reconnect.joinTimeoutMs);
	}

	get currentRoomId(): string | null {
		return this.roomId;
	}

	private open(): void {
		const socket = new WebSocket(config.webSocketUrl);
		this.socket = socket;
		this.expectState();

		socket.onopen = () => {
			if (socket !== this.socket) return;
			this.join();
			this.startHeartbeat();
		};

		socket.onmessage = (event) => {
			if (socket !== this.socket) return;
			const parsed = JSON.parse(event.data) as IncomingMessage;
			this.clearPongTimer();
			if (parsed.event === "pong") {
				this.answersHeartbeats = true;
				return;
			}
			if (parsed.event === "rejoin") {
				// The server has lost track of us, though the connection itself is fine.
				this.join();
				return;
			}
			if (parsed.event === "room-missing") {
				this.disconnect();
				this.handlers.onRoomMissing();
				return;
			}
			// Only a full state message proves the rejoin worked, so reset the backoff here.
			if (parsed.event === "state") {
				this.clearJoinTimer();
				this.reconnectAttempts = 0;
			}
			this.handlers.onMessage(parsed);
		};

		socket.onclose = () => {
			if (socket !== this.socket) return;
			this.stopHeartbeat();
			this.clearJoinTimer();
			this.socket = null;
			if (!this.closedByUser) {
				this.scheduleReconnect();
			}
		};

		socket.onerror = () => {
			if (socket !== this.socket) return;
			this.handlers.onError();
		};
	}

	// API Gateway drops every connection after 2 hours, and sleep or network changes drop it sooner.
	private scheduleReconnect(): void {
		if (this.reconnectTimer || this.socket) return;
		if (this.reconnectAttempts >= config.reconnect.maxAttempts) {
			// Nobody is watching, so there is no one to tell. Coming back to the tab tries again.
			if (document.visibilityState === "hidden") return;
			this.removeWindowListeners();
			this.handlers.onClose();
			return;
		}

		this.handlers.onReconnecting();

		// Offline attempts would only burn retries; the online listener picks this up instead.
		if (!navigator.onLine) return;

		const delay = Math.min(
			config.reconnect.baseDelayMs * 2 ** this.reconnectAttempts,
			config.reconnect.maxDelayMs,
		);
		this.reconnectAttempts += 1;
		this.reconnectTimer = setTimeout(() => {
			this.reconnectTimer = null;
			this.open();
		}, delay);
	}

	private onVisible = (): void => {
		if (document.visibilityState !== "visible") return;
		// The computer may have been asleep, so find out now rather than at the next heartbeat.
		if (this.socket) this.checkConnection();
		else this.reconnectNow();
	};

	private reconnectNow = (): void => {
		if (this.closedByUser || this.socket || !this.roomId || !navigator.onLine) return;
		this.clearReconnectTimer();
		this.reconnectAttempts = 0;
		this.handlers.onReconnecting();
		this.open();
	};

	private addWindowListeners(): void {
		window.addEventListener("online", this.reconnectNow);
		document.addEventListener("visibilitychange", this.onVisible);
	}

	private removeWindowListeners(): void {
		window.removeEventListener("online", this.reconnectNow);
		document.removeEventListener("visibilitychange", this.onVisible);
	}

	private clearReconnectTimer(): void {
		if (this.reconnectTimer) {
			clearTimeout(this.reconnectTimer);
			this.reconnectTimer = null;
		}
	}

	private clearJoinTimer(): void {
		if (this.joinTimer) {
			clearTimeout(this.joinTimer);
			this.joinTimer = null;
		}
	}

	private startHeartbeat(): void {
		this.stopHeartbeat();
		this.heartbeat = setInterval(() => this.checkConnection(), config.heartbeatIntervalMs);
		this.checkConnection();
	}

	/** Keeps the connection from idling out, and replaces it if the server does not answer. */
	private checkConnection(): void {
		if (!this.send({ action: "heartbeat" }) || !this.answersHeartbeats || this.pongTimer) return;
		this.pongTimer = setTimeout(() => {
			this.pongTimer = null;
			this.replaceConnection();
		}, config.pongTimeoutMs);
	}

	private clearPongTimer(): void {
		if (this.pongTimer) {
			clearTimeout(this.pongTimer);
			this.pongTimer = null;
		}
	}

	private stopHeartbeat(): void {
		this.clearPongTimer();
		if (this.heartbeat) {
			clearInterval(this.heartbeat);
			this.heartbeat = null;
		}
	}
}
