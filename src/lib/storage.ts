import { JiraSignIn, LastRoom, Queue } from "./types";

const KEYS = {
	userUUID: "userUUID",
	displayName: "pokerPointDisplayName",
	jiraRoom: "pokerPointJiraRoom",
	jiraSignIn: "pokerPointJiraSignIn",
	lastRoom: "pokerPointLastRoom",
	queue: "pokerPointQueue",
	sittingOut: "pokerPointSittingOut",
};

/** The server deletes a room 8 hours after it is created, so nothing about it is worth keeping longer. */
const ROOM_LIFETIME_MS = 8 * 60 * 60 * 1000;

export function generateUUID(): string {
	if (typeof crypto !== "undefined" && crypto.randomUUID) {
		return crypto.randomUUID();
	}
	return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
		const r = (Math.random() * 16) | 0;
		const v = c === "x" ? r : (r & 0x3) | 0x8;
		return v.toString(16);
	});
}

function read<T>(key: string): T | null {
	if (typeof window === "undefined") return null;
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return null;
		const { savedAt, value } = JSON.parse(raw);
		if (Date.now() - savedAt < ROOM_LIFETIME_MS) return value as T;
		localStorage.removeItem(key);
	} catch {
		// Unreadable or blocked storage is the same as having nothing saved.
	}
	return null;
}

function write(key: string, value: unknown): void {
	try {
		localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), value }));
	} catch {
		// Storage can be full or blocked; the room still works without it.
	}
}

export const storage = {
	getUserUUID(): string {
		if (typeof window === "undefined") return "";
		let uuid = localStorage.getItem(KEYS.userUUID);
		if (!uuid) {
			uuid = generateUUID();
			localStorage.setItem(KEYS.userUUID, uuid);
		}
		return uuid;
	},

	getDisplayName(): string {
		if (typeof window === "undefined") return "";
		return localStorage.getItem(KEYS.displayName) ?? "";
	},

	setDisplayName(name: string): void {
		localStorage.setItem(KEYS.displayName, name);
	},

	/** Jira is linked for one room at a time, as on the server. */
	isJiraLinked(roomId: string): boolean {
		return read<string>(KEYS.jiraRoom) === roomId;
	},

	setJiraLinked(roomId: string): void {
		write(KEYS.jiraRoom, roomId);
	},

	setJiraSignIn(signIn: JiraSignIn): void {
		write(KEYS.jiraSignIn, signIn);
	},

	/** Can only be used once. */
	takeJiraSignIn(): JiraSignIn | null {
		const signIn = read<JiraSignIn>(KEYS.jiraSignIn);
		if (typeof window !== "undefined") localStorage.removeItem(KEYS.jiraSignIn);
		return signIn;
	},

	getLastRoom(): LastRoom | null {
		return read<LastRoom>(KEYS.lastRoom);
	},

	setLastRoom(room: LastRoom): void {
		write(KEYS.lastRoom, room);
	},

	clearLastRoom(): void {
		if (typeof window !== "undefined") localStorage.removeItem(KEYS.lastRoom);
	},

	isSittingOut(roomId: string): boolean {
		return read<string>(KEYS.sittingOut) === roomId;
	},

	setSittingOut(roomId: string, sittingOut: boolean): void {
		if (sittingOut) write(KEYS.sittingOut, roomId);
		else if (typeof window !== "undefined") localStorage.removeItem(KEYS.sittingOut);
	},

	/** Only the latest room's tickets are kept. */
	getQueue(roomId: string): Queue | null {
		const saved = read<Queue & { roomId: string }>(KEYS.queue);
		return saved?.roomId === roomId ? { tickets: saved.tickets, currentId: saved.currentId } : null;
	},

	setQueue(roomId: string, queue: Queue): void {
		write(KEYS.queue, { roomId, ...queue });
	},
};
