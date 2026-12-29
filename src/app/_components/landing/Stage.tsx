"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import VotingCards from "../room/VotingCards";
import ParticipantList from "../room/ParticipantList";
import RevealResults from "../room/RevealResults";
import { cardPresets } from "@/lib/config";
import { Participant, RevealedVote } from "@/lib/types";
import { Laptop, Phone } from "./Devices";
import style from "./Stage.module.css";

const YOU = "you";
const ROOM = "Sprint 24 planning";
const TICKET = "Checkout refactor";

const PEOPLE: Participant[] = [
	{ userId: "alex", displayName: "Alex" },
	{ userId: "mara", displayName: "Mara" },
	{ userId: "sam", displayName: "Sam" },
	{ userId: YOU, displayName: "You" },
];

/** The simulated teammates. Two vote on their own; the last one follows the visitor. */
const EARLY = [
	{ userId: "alex", afterMs: 1400 },
	{ userId: "mara", afterMs: 2600 },
];
const LATE = { userId: "sam", afterMs: 900 };
const REVEAL_AFTER_MS = 2000;
const VOTES: Record<string, string> = { alex: "5", mara: "5", sam: "8" };

const nameFor = (id: string) => PEOPLE.find((p) => p.userId === id)?.displayName ?? "";
const noop = () => {};

/**
 * One room on two devices: the phone is the visitor's and can be used, the laptop follows along.
 * Built from the real room components, with simulated teammates and no network.
 */
export default function Stage() {
	const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
	const [round, setRound] = useState(0);
	const [myVote, setMyVote] = useState<string | null>(null);
	const [arrived, setArrived] = useState<string[]>([]);
	const [revealed, setRevealed] = useState(false);

	const arrive = useCallback((userId: string) => {
		setArrived((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
	}, []);

	useEffect(() => {
		const early = EARLY.map(({ userId, afterMs }) => setTimeout(() => arrive(userId), afterMs));
		return () => early.forEach(clearTimeout);
	}, [round, arrive]);

	useEffect(() => () => timers.current.forEach(clearTimeout), []);

	const vote = useCallback(
		(value: string) => {
			setMyVote(value);
			if (timers.current.length > 0) return;
			timers.current = [
				setTimeout(() => arrive(LATE.userId), LATE.afterMs),
				setTimeout(() => {
					EARLY.forEach(({ userId }) => arrive(userId));
					setRevealed(true);
				}, REVEAL_AFTER_MS),
			];
		},
		[arrive],
	);

	function again() {
		timers.current.forEach(clearTimeout);
		timers.current = [];
		setMyVote(null);
		setArrived([]);
		setRevealed(false);
		setRound((n) => n + 1);
	}

	const voted = new Set(myVote === null ? arrived : [...arrived, YOU]);
	const results: RevealedVote[] = PEOPLE.map(({ userId }) => ({
		userId,
		vote: userId === YOU ? (myVote ?? "") : VOTES[userId],
	}));

	return (
		<div className={style.stage}>
			<div className={style.devices}>
				<div className={style.laptop} aria-hidden="true" inert>
					<Laptop>
						<div className={style.desk}>
							<div className={style.deskBar}>
								<img src="/logo-light.svg" alt="" className={style.logoLight} />
								<img src="/logo.svg" alt="" className={style.logoDark} />
								<span>{ROOM}</span>
								<span className={style.leave}>Leave</span>
							</div>
							<div className={style.deskGrid}>
								<div>
									<div className={`sheet ${style.board}`}>
										<p className={style.label}>{revealed ? "Results" : "Now estimating"}</p>
										<p className={style.ticket}>{TICKET}</p>
										{revealed ? (
											<RevealResults votes={results} displayNameFor={nameFor} />
										) : (
											<VotingCards
												showHeader={false}
												cards={cardPresets.fibonacci}
												selectedVote={null}
												votingOpen
												currentCard={TICKET}
												onVote={noop}
											/>
										)}
									</div>
									<div className={`sheet ${style.next}`}>
										<p className={style.nextTitle}>Tickets</p>
										<p>Rate-limit the public API</p>
										<p>Onboarding empty states</p>
										<p>Move webhooks to a queue</p>
									</div>
								</div>
								<div className={`sheet ${style.team}`}>
									<ParticipantList participants={PEOPLE} votedUserIds={voted} votingOpen={!revealed} />
								</div>
							</div>
						</div>
					</Laptop>
				</div>

				<div className={style.phone} role="group" aria-label="Demo room. Your teammates are simulated.">
					<Phone>
						<div className={style.hand}>
							<p className={style.handRoom}>{ROOM}</p>
							<p className={style.handTicket}>{TICKET}</p>
							{revealed ? (
								<div className={style.handResult} role="status">
									<span className={style.handLabel}>Most picked</span>
									<span className={style.handNumber}>5</span>
									<span className={style.handYours}>You picked {myVote}</span>
									<button type="button" className={style.again} onClick={again}>
										<RotateCcw size={15} aria-hidden="true" /> Vote again
									</button>
								</div>
							) : (
								<div className={style.handCards}>
									{cardPresets.fibonacci.map((value) => (
										<button
											key={value}
											type="button"
											aria-pressed={value === myVote}
											aria-label={`Vote ${value}`}
											className={`${style.pick} ${value === myVote ? style.picked : ""}`}
											onClick={() => vote(value)}
										>
											{value}
										</button>
									))}
								</div>
							)}
							{!revealed && (
								<p className={style.handHint}>
									{myVote === null ? "Pick a card" : "Waiting for the others"}
								</p>
							)}
						</div>
					</Phone>
				</div>
			</div>
			<p className={style.caption}>Go on, pick one. The phone works. Alex, Mara and Sam are simulated.</p>
		</div>
	);
}
