import { config } from "./config";

export async function createRoom(
	roomName: string,
	cards: string[],
	userUUID: string,
): Promise<{ roomId: string }> {
	const response = await fetch(`${config.apiBaseUrl}/create-room`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ roomName, cards, userUUID }),
	}).catch(() => {
		throw new Error("Could not reach PokerPoint. Check your connection and try again.");
	});

	if (!response.ok) {
		const errorData = await response.json().catch(() => ({}));
		throw new Error(errorData.error || "Could not create the room. Please try again.");
	}

	return response.json();
}

export async function roomExists(roomId: string): Promise<boolean> {
	const response = await fetch(`${config.apiBaseUrl}/check?roomId=${encodeURIComponent(roomId)}`).catch(
		() => null,
	);
	// Failing to ask is not the same as being told no.
	if (!response?.ok) {
		throw new Error("Could not reach PokerPoint. Check your connection and try again.");
	}
	const body = await response.json();
	return Boolean(body.valid);
}
