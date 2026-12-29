"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import AppHeader from "./AppHeader";
import Hand from "./Hand";
import JiraImport from "./JiraImport";
import PeoplePanel, { Person } from "./PeoplePanel";
import Results from "./Results";
import StartTicket from "./StartTicket";
import Table from "./Table";
import TicketQueue from "./TicketQueue";
import Button from "../shared/Button";
import { useToast } from "../shared/Toast";
import { useQueue } from "@/hooks/useQueue";
import { Failure, UseRoom } from "@/hooks/useRoom";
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

const FAILURES: Record<Failure, string> = {
	"sit-out": "The room has not been told that you changed your seat. Others may still see the old one.",
	reveal: "The reveal did not go through. Try again.",
	card: "The ticket did not start. Try again.",
	jira: "Jira did not answer. Try again, or sign in to Jira again.",
};

function voteStatus(voted: number, total: number) {
	if (total > 1 && voted === total) return "Everyone has voted";
	if (total === 0) return "Everyone is sitting out";
	return `${voted} of ${total} voted`;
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

	const people: Person[] = participants.map((p) => ({
		id: p.userId,
		name: p.displayName,
		isYou: p.userId === me,
		sittingOut: p.sittingOut ?? false,
		voted: votingOpen && votedUserIds.has(p.userId),
		vote: revealedVotes?.find((v) => v.userId === p.userId)?.vote ?? null,
	}));
	revealedVotes?.forEach((v) => {
		if (!participants.some((p) => p.userId === v.userId)) {
			people.push({ id: v.userId, name: v.name, isYou: false, sittingOut: false, voted: true, vote: v.vote });
		}
	});
	// Someone who sits out after the reveal still has their card on the table.
	const seats = people.filter((p) => !p.sittingOut || p.vote !== null);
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

			<main className={style.main}>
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

					<Table seats={seats} revealed={revealed} onInvite={participants.length < 2 ? invite : undefined} />

					{votingOpen && (
						<div className={style.dock}>
							{room.sittingOut ? (
								<p className={style.watching}>
									You are sitting out.{" "}
									<button type="button" onClick={() => room.setSittingOut(false)}>
										Join the voting
									</button>
								</p>
							) : (
								<Hand cards={room.cards} selected={selectedVote} onVote={room.vote} />
							)}
						</div>
					)}

					{votingOpen && (
						<div className={style.status}>
							<p role="status">{voteStatus(votedCount, seats.length)}</p>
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
										<p className={style.sub}>That was the last ticket. Add more to your list to keep going.</p>
									)}
								</div>
							)}
							{!isOwner && <p className={style.sub}>Waiting for the host to move on.</p>}
						</div>
					)}

				</div>

				{isOwner && (
					<aside className={`${style.side} ${style.left}`}>
						<TicketQueue
							queue={queue}
							currentId={current?.id ?? null}
							busy={busy}
							onStart={start}
							onImport={() => setImporting(true)}
						/>
					</aside>
				)}
				<aside className={`${style.side} ${style.right}`}>
					<PeoplePanel
						people={people}
						round={votingOpen ? "voting" : revealed ? "revealed" : "none"}
						onSitOut={room.setSittingOut}
					/>
				</aside>
			</main>

			{importing && (
				<JiraImport
					roomId={roomId}
					tickets={room.jiraTickets}
					error={room.jiraError}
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
