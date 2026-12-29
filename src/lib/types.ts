export interface Participant {
	userId: string;
	displayName: string;
	/** Watching without voting. Missing from servers that do not support it yet. */
	sittingOut?: boolean;
}

export interface RoomState {
	roomName: string;
	card: string;
	cards: string[];
	ownerUUID: string;
	participants: Participant[];
	votes: string[];
	/** The results if the cards are turned over, or null. Missing from servers that do not keep them. */
	revealed?: Vote[] | null;
}

export interface Vote {
	userId: string;
	vote: string;
}

/** A vote with the voter's name kept alongside, so it survives them leaving the room. */
export interface RevealedVote extends Vote {
	name: string;
}

export interface Ticket {
	id: string;
	text: string;
	estimate: string | null;
}

export interface Queue {
	tickets: Ticket[];
	currentId: string | null;
}

/** A Jira sign-in that has been started and not yet finished. */
export interface JiraSignIn {
	state: string;
	roomId: string;
}

export interface LastRoom {
	roomId: string;
	roomName: string;
}

export interface JiraTicket {
	key: string;
	summary: string;
}

export type IncomingMessage =
	| { event: "state"; data: RoomState }
	| { event: "user-join"; data: Participant }
	| { event: "user-disconnect"; data: { userId: string } }
	| { event: "vote"; data: { userId: string } }
	| { event: "jira"; data: { items: JiraTicket[]; error?: string } }
	| { event: "show"; data: Vote[] }
	| { event: "card"; data: { name: string } }
	| { event: "sit-out"; data: { userId: string; sittingOut: boolean } }
	| { event: "pong" }
	| { event: "rejoin" }
	| { event: "room-missing" };

export type OutgoingMessage =
	| { action: "join"; roomId: string; displayName: string; userId: string; sittingOut: boolean }
	| { action: "sit-out"; roomId: string; userId: string; sittingOut: boolean }
	| { action: "heartbeat" }
	| { action: "vote"; roomId: string; vote: string; userId: string }
	| { action: "show"; roomId: string }
	| { action: "card"; roomId: string; name: string }
	| { action: "jira"; roomId: string; userId: string; jql: string };

export const NO_CARD = "N/A";
