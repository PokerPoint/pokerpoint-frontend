"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, RotateCcw } from "lucide-react";
import Button from "../shared/Button";
import Reveal from "../shared/Reveal";
import VotingCards from "../room/VotingCards";
import ParticipantList from "../room/ParticipantList";
import RevealResults from "../room/RevealResults";
import { cardPresets } from "@/lib/config";
import { Participant, RevealedVote } from "@/lib/types";
import style from "./Demo.module.css";

const YOU = "you";
const TICKET = "PROJ-128 Checkout refactor";

const PEOPLE: Participant[] = [
	{ userId: YOU, displayName: "You" },
	{ userId: "alex", displayName: "Alex" },
	{ userId: "mara", displayName: "Mara" },
	{ userId: "sam", displayName: "Sam" },
];

/** What the simulated teammates vote, and how long after the visitor they do it. */
const TEAMMATES = [
	{ userId: "alex", vote: "5", afterMs: 600 },
	{ userId: "mara", vote: "5", afterMs: 1300 },
	{ userId: "sam", vote: "8", afterMs: 2100 },
];

const nameFor = (id: string) => PEOPLE.find((p) => p.userId === id)?.displayName ?? "";

/** A working room built from the real components, with simulated teammates and no network. */
export default function Demo() {
	const windowRef = useRef<HTMLDivElement>(null);
	const onScreen = useRef(false);
	const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
	const [myVote, setMyVote] = useState<string | null>(null);
	const [arrived, setArrived] = useState<string[]>([]);
	const [results, setResults] = useState<RevealedVote[] | null>(null);

	useEffect(() => {
		const el = windowRef.current;
		if (!el) return;
		const observer = new IntersectionObserver(([entry]) => {
			onScreen.current = entry.isIntersecting;
		});
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	const clearTimers = useCallback(() => {
		timers.current.forEach(clearTimeout);
		timers.current = [];
	}, []);

	useEffect(() => clearTimers, [clearTimers]);

	const vote = useCallback((value: string) => {
		// VotingCards listens for number keys on the whole page, so ignore them while scrolled away.
		if (!onScreen.current) return;
		setMyVote(value);
		if (timers.current.length > 0) return;
		timers.current = TEAMMATES.map(({ userId, afterMs }) =>
			setTimeout(() => setArrived((prev) => [...prev, userId]), afterMs),
		);
	}, []);

	function reveal() {
		if (myVote === null) return;
		clearTimers();
		setResults([
			{ userId: YOU, vote: myVote },
			...TEAMMATES.filter((t) => arrived.includes(t.userId)).map(({ userId, vote }) => ({ userId, vote })),
		]);
	}

	function reset() {
		clearTimers();
		setMyVote(null);
		setArrived([]);
		setResults(null);
	}

	const voted = new Set(myVote === null ? arrived : [YOU, ...arrived]);

	return (
		<section id="demo" className={style.section}>
			<div className={`aura ${style.stage}`}>
				<div className={style.head}>
					<h2 className={style.title}>Try it. Right here.</h2>
					<p className={style.sub}>Pick a card. Your teammates in this demo are simulated.</p>
				</div>

				<Reveal delay={120}>
					<div ref={windowRef} className={`glass ${style.window}`}>
						<div className={style.board}>
							<header className={style.boardHead}>
								<div>
									<p className={style.label}>{results ? "Results" : "Now estimating"}</p>
									<h3 className={style.ticket}>{TICKET}</h3>
								</div>
								{results ? (
									<Button variant="ghost" onClick={reset}>
										<RotateCcw size={16} aria-hidden="true" />
										Vote again
									</Button>
								) : (
									<Button onClick={reveal} disabled={myVote === null}>
										<Eye size={16} aria-hidden="true" />
										Reveal estimates
									</Button>
								)}
							</header>
							{results ? (
								<RevealResults votes={results} displayNameFor={nameFor} />
							) : (
								<VotingCards
									showHeader={false}
									cards={cardPresets.fibonacci}
									selectedVote={myVote}
									votingOpen
									currentCard={TICKET}
									onVote={vote}
								/>
							)}
						</div>
						<div className={style.side}>
							<ParticipantList participants={PEOPLE} votedUserIds={voted} votingOpen={results === null} />
						</div>
					</div>
				</Reveal>
			</div>
		</section>
	);
}
