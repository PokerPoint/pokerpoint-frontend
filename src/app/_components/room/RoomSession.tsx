"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import AppHeader from "./AppHeader";
import Hand from "./Hand";
import JiraImport from "./JiraImport";
import Results from "./Results";
import StartTicket from "./StartTicket";
import Table, { Seat } from "./Table";
import TicketQueue from "./TicketQueue";
import Button from "../shared/Button";
import { useToast } from "../shared/Toast";
import { useQueue } from "@/hooks/useQueue";
import { Pending, UseRoom } from "@/hooks/useRoom";
import { config, roomUrl } from "@/lib/config";
import { summarise } from "@/lib/results";
import { storage } from "@/lib/storage";
import { NO_CARD, Ticket } from "@/lib/types";
import style from "./RoomSession.module.css";

interface Props {
	room: UseRoom;
	roomId: string;
	/** Open the Jira import straight away, after coming back from signing in. */
	startWithJira: boolean;
	onLeave: () => void;
}

const FAILURES: Record<Pending, string> = {
	reveal: "The reveal did not go through. Try again.",
	card: "The ticket did not start. Try again.",
	jira: "Jira did not answer. Try again, or sign in to Jira again.",
};

function voteStatus(voted: number, total: number, myVote: string | null) {
	if (total > 1 && voted === total) return "Everyone has voted";
	const count = `${voted} of ${total} voted`;
	return myVote === null ? count : `${count}. You can change yours until the reveal.`;
}

export default function RoomSession({ room, roomId, startWithJira, onLeave }: Props) {
	const { notify } = useToast();
	const queue = useQueue(roomId);
	const [copied, setCopied] = useState(false);
	const [importing, setImporting] = useState(startWithJira);

	const { currentCard, failure, isOwner, participants, revealedVotes, selectedVote, votedUserIds, votingOpen } = room;
	const me = storage.getUserUUID();
	const hasTicket = currentCard !== NO_CARD;
	const revealed = revealedVotes !== null;
	const offline = room.reconnecting;
	const busy = offline || room.pending !== null;

	const summary = revealedVotes && summarise(revealedVotes, room.cards);
	const current =
		queue.tickets.find((t) => t.id === queue.currentId && t.text === currentCard) ??
		queue.tickets.find((t) => t.text === currentCard) ??
		null;
	const currentIndex = current ? queue.tickets.indexOf(current) : -1;
	const waiting = queue.tickets.filter((t) => t !== current && t.estimate === null);
	const next = waiting.find((t) => queue.tickets.indexOf(t) > currentIndex) ?? waiting[0] ?? null;
	const suggestion = summary?.top.length === 1 ? summary.top[0] : null;
	const estimate = current?.estimate ?? suggestion;

	useEffect(() => {
		if (failure) notify(FAILURES[failure.request], "error");
	}, [failure, notify]);

	// Lets people who have wandered off to another tab see that they are needed.
	useEffect(() => {
		const before = document.title;
		if (votingOpen && selectedVote === null) document.title = `Vote: ${currentCard}`;
		else if (revealed) document.title = `Results: ${currentCard}`;
		else document.title = room.roomName;
		return () => {
			document.title = before;
		};
	}, [votingOpen, selectedVote, revealed, currentCard, room.roomName]);

	const seats: Seat[] = participants.map((p) => ({
		id: p.userId,
		name: p.userId === me ? `${p.displayName} (you)` : p.displayName,
		voted: votingOpen && votedUserIds.has(p.userId),
		vote: revealedVotes?.find((v) => v.userId === p.userId)?.vote ?? null,
	}));
	revealedVotes?.forEach((v) => {
		if (!participants.some((p) => p.userId === v.userId)) {
			seats.push({ id: v.userId, name: v.name, voted: true, vote: v.vote });
		}
	});
	const votedCount = seats.filter((s) => s.voted).length;

	async function invite() {
		const url = roomUrl(roomId);
		try {
			await navigator.clipboard.writeText(url);
			setCopied(true);
			notify("Invite link copied", "success");
			setTimeout(() => setCopied(false), config.copyResetDelayMs);
		} catch {
			notify(`Copying is blocked. Share this link: ${url}`, "error");
		}
	}

	function start(ticket: Ticket) {
		queue.setCurrent(ticket.id);
		room.setCard(ticket.text);
	}

	function startNew(text: string) {
		start(queue.add([text])[0]);
	}

	function finish() {
		if (current && estimate !== null) queue.setEstimate(current.id, estimate);
		if (next) start(next);
	}

	function voteAgain() {
		if (current) queue.setEstimate(current.id, null);
		room.setCard(currentCard);
	}

	const saved = current !== null && current.estimate !== null;

	return (
		<>
			<AppHeader room={{ name: room.roomName, copied, alone: participants.length < 2, onInvite: invite, onLeave }} />
			{offline && (
				<div className={style.offline} role="status">
					<span className={style.offlinePill}>
						<WifiOff size={16} aria-hidden="true" />
						Connection lost. Reconnecting…
					</span>
				</div>
			)}

			<main className={`${style.main} ${isOwner ? style.withQueue : ""}`}>
				<div className={style.play}>
					<header className={style.head}>
						<p className={style.label}>
							{!hasTicket ? room.roomName : revealed ? "Results" : "Now voting"}
						</p>
						<h1 className={style.ticket}>
							{hasTicket ? currentCard : isOwner ? "What are you estimating first?" : "Waiting for the first ticket"}
						</h1>
						{!hasTicket &&
							(isOwner ? (
								<div className={style.first}>
									{next ? (
										<Button size="lg" disabled={busy} onClick={() => start(next)}>
											{room.pending === "card" ? "Starting" : `Start with ${next.text}`}
										</Button>
									) : (
										<StartTicket busy={busy} onStart={startNew} />
									)}
								</div>
							) : (
								<p className={style.sub}>Voting opens here as soon as the host starts one.</p>
							))}
					</header>

					<Table seats={seats} revealed={revealed} onInvite={invite} />

					{votingOpen && (
						<div className={style.status}>
							<p role="status">{voteStatus(votedCount, seats.length, selectedVote)}</p>
							{isOwner && (
								<Button size="lg" onClick={room.reveal} disabled={busy || votedCount === 0}>
									{room.pending === "reveal" ? "Revealing" : "Reveal cards"}
								</Button>
							)}
						</div>
					)}

					{summary && (
						<div className={style.outcome}>
							<Results summary={summary} />
							{isOwner && (
								<div className={style.decide}>
									{current && (
										<div className={style.estimate} role="group" aria-label="Agreed estimate">
											<span>Agreed estimate</span>
											<div className={style.options}>
												{room.cards.map((value) => (
													<button
														key={value}
														type="button"
														aria-pressed={value === estimate}
														onClick={() => queue.setEstimate(current.id, value)}
													>
														{value}
													</button>
												))}
											</div>
										</div>
									)}
									<div className={style.moves}>
										<Button variant="ghost" size="lg" disabled={busy} onClick={voteAgain}>
											Vote again
										</Button>
										{next ? (
											<Button size="lg" disabled={busy} onClick={finish}>
												{room.pending === "card" ? "Starting" : "Next ticket"}
											</Button>
										) : (
											current && (
												<Button size="lg" disabled={saved || estimate === null} onClick={finish}>
													{saved ? "Estimate saved" : "Save estimate"}
												</Button>
											)
										)}
									</div>
									{!next && saved && (
										<div className={style.another}>
											<p>That was the last ticket. Add another to keep going.</p>
											<StartTicket busy={busy} onStart={startNew} />
										</div>
									)}
								</div>
							)}
							{!isOwner && <p className={style.sub}>Waiting for the host to move on.</p>}
						</div>
					)}

					{votingOpen && (
						<div className={style.dock}>
							<Hand cards={room.cards} selected={selectedVote} onVote={room.vote} />
						</div>
					)}
				</div>

				{isOwner && (
					<aside className={style.side}>
						<TicketQueue
							queue={queue}
							currentId={current?.id ?? null}
							busy={busy}
							onStart={start}
							onImport={() => setImporting(true)}
						/>
					</aside>
				)}
			</main>

			{importing && (
				<JiraImport
					roomId={roomId}
					tickets={room.jiraTickets}
					busy={busy}
					onFetch={room.fetchJira}
					onAdd={(texts) => {
						queue.add(texts);
						setImporting(false);
						notify(texts.length === 1 ? "Ticket added" : `${texts.length} tickets added`, "success");
					}}
					onClose={() => setImporting(false)}
				/>
			)}
		</>
	);
}
