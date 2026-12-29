export const config = {
	apiBaseUrl: "https://api.production.pokerpoint.co.uk",
	webSocketUrl: "wss://wss.production.pokerpoint.co.uk",
	jira: {
		clientId: "HDIuLGOg69GDy95TMXopOPGXJAdN0sdf",
		linkUrl: "https://api.production.pokerpoint.co.uk/jira/link",
		redirectUri: "https://api.production.pokerpoint.co.uk/jira/callback",
		scope: "read:jira-work",
	},
	heartbeatIntervalMs: 30000,
	// How long a live connection may take to answer a heartbeat.
	pongTimeoutMs: 10000,
	reconnect: {
		baseDelayMs: 1000,
		maxDelayMs: 30000,
		maxAttempts: 10,
		joinTimeoutMs: 15000,
	},
	copyResetDelayMs: 2000,
	// The server takes a second or two to answer; past this it is not going to.
	replyTimeoutMs: 10000,
};

/** Kept in step with shared/limits.ts in pokerpoint-backend, which enforces them. */
export const limits = {
	name: 40,
	roomName: 80,
	ticket: 300,
	card: 12,
	cards: 30,
};

export const cardPresets = {
	fibonacci: ["0", "1", "2", "3", "5", "8", "13"],
	tShirt: ["XS", "S", "M", "L", "XL", "XXL"],
};

export const site = {
	name: "PokerPoint",
	title: "PokerPoint | Planning poker for agile teams",
	description:
		"Free, real-time planning poker for agile teams. Create a room, invite your team and estimate together in seconds. No sign-up required.",
	url: "https://www.pokerpoint.co.uk",
};

export function canonicalRoomUrl(roomId: string): string {
	return `${site.url}/app/?roomId=${encodeURIComponent(roomId)}`;
}

/** Accepts a room link or a bare room ID. */
export function parseRoomId(input: string): string {
	const text = input.trim();
	try {
		return new URL(text).searchParams.get("roomId") ?? text;
	} catch {
		return text;
	}
}

export function roomUrl(roomId: string): string {
	if (typeof window === "undefined") {
		return canonicalRoomUrl(roomId);
	}
	return `${window.location.origin}/app/?roomId=${encodeURIComponent(roomId)}`;
}
