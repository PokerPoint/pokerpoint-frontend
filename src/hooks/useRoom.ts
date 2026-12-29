"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { config } from "@/lib/config";
import { WebSocketService } from "@/lib/websocket";
import { storage } from "@/lib/storage";
import { JiraTicket, NO_CARD, Participant, RevealedVote, RoomState, Vote } from "@/lib/types";

export type RoomStatus = "idle" | "joining" | "joined" | "disconnected" | "closed";

/** A request the server has not answered yet. */
export type Pending = "reveal" | "card" | "jira";

export type Failure = Pending | "sit-out";

export interface UseRoom {
	status: RoomStatus;
	reconnecting: boolean;
	roomId: string | null;
	roomName: string;
	currentCard: string;
	cards: string[];
	participants: Participant[];
	votedUserIds: Set<string>;
	selectedVote: string | null;
	isOwner: boolean;
	votingOpen: boolean;
	revealedVotes: RevealedVote[] | null;
	jiraTickets: JiraTicket[] | null;
	/** Why Jira could not answer the last query, in words to show. */
	jiraError: string | null;
	pending: Pending | null;
	/** Set when a request went unanswered; a new object each time. */
	failure: { request: Failure } | null;
	sittingOut: boolean;
	join: (roomId: string, displayName: string) => void;
	vote: (value: string) => void;
	reveal: () => void;
	setCard: (name: string) => void;
	fetchJira: (jql: string) => void;
	setSittingOut: (sittingOut: boolean) => void;
	leave: () => void;
}

export function useRoom(): UseRoom {
	const serviceRef = useRef<WebSocketService | null>(null);
	if (serviceRef.current === null) {
		serviceRef.current = new WebSocketService();
	}

	const [status, setStatus] = useState<RoomStatus>("idle");
	const [reconnecting, setReconnecting] = useState(false);
	const [roomId, setRoomId] = useState<string | null>(null);
	const [roomName, setRoomName] = useState("");
	const [currentCard, setCurrentCard] = useState(NO_CARD);
	const [cards, setCards] = useState<string[]>([]);
	const [participants, setParticipants] = useState<Participant[]>([]);
	const [votedUserIds, setVotedUserIds] = useState<Set<string>>(new Set());
	const [selectedVote, setSelectedVote] = useState<string | null>(null);
	const [isOwner, setIsOwner] = useState(false);
	const [revealedVotes, setRevealedVotes] = useState<RevealedVote[] | null>(null);
	const [jiraTickets, setJiraTickets] = useState<JiraTicket[] | null>(null);
	const [jiraError, setJiraError] = useState<string | null>(null);
	const [sittingOut, setSittingOutState] = useState(false);
	const [pending, setPending] = useState<Pending | null>(null);
	const [failure, setFailure] = useState<{ request: Failure } | null>(null);

	// What the message handlers need to compare against, outside of React's render cycle.
	const names = useRef(new Map<string, string>());
	const card = useRef(NO_CARD);
	const myVote = useRef<{ value: string; confirmed: boolean } | null>(null);
	const voteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const sitOutTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

	const settle = useCallback(() => {
		if (replyTimer.current) clearTimeout(replyTimer.current);
		replyTimer.current = null;
		setPending(null);
	}, []);

	/** The votes with names attached, falling back for people who have gone. */
	const withNames = useCallback(
		(votes: Vote[]): RevealedVote[] =>
			votes.map((v) => ({ ...v, name: names.current.get(v.userId) ?? "Someone who left" })),
		[],
	);

	useEffect(() => {
		const service = serviceRef.current;
		return () => {
			service?.disconnect();
			if (replyTimer.current) clearTimeout(replyTimer.current);
			if (sitOutTimer.current) clearTimeout(sitOutTimer.current);
			if (voteTimer.current) clearTimeout(voteTimer.current);
		};
	}, []);

	const castVote = useCallback((nextRoomId: string, value: string) => {
		serviceRef.current?.send({
			action: "vote",
			roomId: nextRoomId,
			vote: value,
			userId: storage.getUserUUID(),
		});
		// Unconfirmed votes are sent again once the replacement connection has the room state.
		if (voteTimer.current) clearTimeout(voteTimer.current);
		voteTimer.current = setTimeout(() => {
			if (myVote.current && !myVote.current.confirmed) serviceRef.current?.replaceConnection();
		}, config.replyTimeoutMs);
	}, []);

	const applyState = useCallback(
		(nextRoomId: string, data: RoomState) => {
			const me = storage.getUserUUID();
			const nextCard = data.card || NO_CARD;
			const sameTicket = nextCard === card.current;
			card.current = nextCard;
			data.participants.forEach((p) => names.current.set(p.userId, p.displayName));

			setRoomName(data.roomName);
			setCurrentCard(nextCard);
			setCards(data.cards);
			setIsOwner(data.ownerUUID === me);

			// Votes on the server mean a round is running, so results from before a drop are out of date.
			if (data.revealed) setRevealedVotes(withNames(data.revealed));
			else if (data.revealed === null || !sameTicket || data.votes.length > 0) setRevealedVotes(null);

			const amOut = storage.isSittingOut(nextRoomId);
			setSittingOutState(amOut);
			setParticipants(data.participants.map((p) => (p.userId === me ? { ...p, sittingOut: amOut } : p)));

			const voted = new Set(data.votes);
			const vote = myVote.current;
			if (vote && sameTicket && !data.revealed && !vote.confirmed && !voted.has(me)) {
				// Cast while the connection was down, so the server never got it.
				castVote(nextRoomId, vote.value);
				voted.add(me);
			} else if (!voted.has(me)) {
				myVote.current = null;
				setSelectedVote(null);
			}
			setVotedUserIds(voted);
			setReconnecting(false);
			setStatus("joined");
		},
		[castVote, withNames],
	);

	const join = useCallback(
		(nextRoomId: string, displayName: string) => {
			const me = storage.getUserUUID();
			storage.setDisplayName(displayName);
			setRoomId(nextRoomId);
			setStatus("joining");
			serviceRef.current?.setSittingOut(storage.isSittingOut(nextRoomId));
			serviceRef.current?.connect(nextRoomId, displayName, {
				onMessage: (message) => {
					switch (message.event) {
						case "state":
							applyState(nextRoomId, message.data);
							break;
						case "user-join": {
							const joined =
								message.data.userId === me
									? { ...message.data, sittingOut: storage.isSittingOut(nextRoomId) }
									: message.data;
							names.current.set(joined.userId, joined.displayName);
							setParticipants((prev) =>
								prev.some((p) => p.userId === joined.userId)
									? prev.map((p) => (p.userId === joined.userId ? joined : p))
									: [...prev, joined],
							);
							break;
						}
						case "user-disconnect":
							// We are plainly still here: this was an older connection of ours going away.
							if (message.data.userId === me) break;
							// Their vote still counts on the server, so it stays in the voted set.
							setParticipants((prev) => prev.filter((p) => p.userId !== message.data.userId));
							break;
						case "vote":
							if (message.data.userId === me && myVote.current) myVote.current.confirmed = true;
							setVotedUserIds((prev) => new Set(prev).add(message.data.userId));
							break;
						case "sit-out": {
							const { userId, sittingOut: out } = message.data;
							if (userId === me && sitOutTimer.current) clearTimeout(sitOutTimer.current);
							setParticipants((prev) => prev.map((p) => (p.userId === userId ? { ...p, sittingOut: out } : p)));
							if (out) setVotedUserIds((prev) => new Set([...prev].filter((id) => id !== userId)));
							break;
						}
						case "jira":
							settle();
							setJiraError(message.data.error ?? null);
							setJiraTickets(message.data.error ? null : message.data.items);
							break;
						case "show":
							settle();
							myVote.current = null;
							setSelectedVote(null);
							setRevealedVotes(withNames(message.data));
							break;
						case "card":
							settle();
							card.current = message.data.name;
							myVote.current = null;
							setCurrentCard(message.data.name);
							setVotedUserIds(new Set());
							setSelectedVote(null);
							setRevealedVotes(null);
							break;
					}
				},
				onReconnecting: () => {
					settle();
					setReconnecting(true);
				},
				onClose: () => {
					settle();
					setReconnecting(false);
					setStatus("disconnected");
				},
				onRoomMissing: () => {
					settle();
					setReconnecting(false);
					setStatus("closed");
				},
			});
		},
		[applyState, settle, withNames],
	);

	const vote = useCallback(
		(value: string) => {
			if (!roomId) return;
			myVote.current = { value, confirmed: false };
			setSelectedVote(value);
			setVotedUserIds((prev) => new Set(prev).add(storage.getUserUUID()));
			castVote(roomId, value);
		},
		[roomId, castVote],
	);

	/** Sends a request that the server answers with an event, and gives up if it does not. */
	const request = useCallback(
		(kind: Pending, message: Parameters<WebSocketService["send"]>[0]) => {
			settle();
			if (!serviceRef.current?.send(message)) {
				setFailure({ request: kind });
				return;
			}
			setPending(kind);
			replyTimer.current = setTimeout(() => {
				settle();
				setFailure({ request: kind });
				// Jira can simply be slow, but the room itself always answers on a working connection.
				if (kind !== "jira") serviceRef.current?.replaceConnection();
			}, config.replyTimeoutMs);
		},
		[settle],
	);

	const reveal = useCallback(() => {
		if (roomId) request("reveal", { action: "show", roomId });
	}, [roomId, request]);

	const setCard = useCallback(
		(name: string) => {
			if (roomId) request("card", { action: "card", roomId, name });
		},
		[roomId, request],
	);

	const fetchJira = useCallback(
		(jql: string) => {
			if (!roomId) return;
			setJiraTickets(null);
			setJiraError(null);
			request("jira", { action: "jira", roomId, userId: storage.getUserUUID(), jql });
		},
		[roomId, request],
	);

	const setSittingOut = useCallback(
		(out: boolean) => {
			if (!roomId) return;
			const me = storage.getUserUUID();
			storage.setSittingOut(roomId, out);
			serviceRef.current?.setSittingOut(out);
			setSittingOutState(out);
			setParticipants((prev) => prev.map((p) => (p.userId === me ? { ...p, sittingOut: out } : p)));
			if (out) {
				myVote.current = null;
				setSelectedVote(null);
				setVotedUserIds((prev) => new Set([...prev].filter((id) => id !== me)));
			}
			if (sitOutTimer.current) clearTimeout(sitOutTimer.current);
			// If the connection is down, the next join carries it instead.
			if (serviceRef.current?.send({ action: "sit-out", roomId, userId: me, sittingOut: out })) {
				sitOutTimer.current = setTimeout(() => setFailure({ request: "sit-out" }), config.replyTimeoutMs);
			}
		},
		[roomId],
	);

	const leave = useCallback(() => {
		if (sitOutTimer.current) clearTimeout(sitOutTimer.current);
		serviceRef.current?.disconnect();
		settle();
		names.current.clear();
		card.current = NO_CARD;
		myVote.current = null;
		setStatus("idle");
		setReconnecting(false);
		if (roomId) storage.setSittingOut(roomId, false);
		setSittingOutState(false);
		setRoomId(null);
		setRoomName("");
		setCurrentCard(NO_CARD);
		setCards([]);
		setParticipants([]);
		setVotedUserIds(new Set());
		setSelectedVote(null);
		setIsOwner(false);
		setRevealedVotes(null);
		setJiraTickets(null);
		setJiraError(null);
		setFailure(null);
	}, [roomId, settle]);

	return {
		status,
		reconnecting,
		roomId,
		roomName,
		currentCard,
		cards,
		participants,
		votedUserIds,
		selectedVote,
		isOwner,
		votingOpen: currentCard !== NO_CARD && revealedVotes === null,
		revealedVotes,
		jiraTickets,
		jiraError,
		pending,
		failure,
		sittingOut,
		join,
		vote,
		reveal,
		setCard,
		fetchJira,
		setSittingOut,
		leave,
	};
}
