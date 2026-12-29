"use client";

import { useEffect, useRef, useState } from "react";
import { CardBack, CardFace } from "../shared/PlayingCard";
import style from "./HiddenVotes.module.css";

const HANDS = [
	{ name: "Alex", vote: "5" },
	{ name: "Mara", vote: "5" },
	{ name: "Sam", vote: "13" },
	{ name: "Jin", vote: "3" },
];

/** Four face-down cards that turn over once, together, when they come into view. */
export default function HiddenVotes() {
	const ref = useRef<HTMLDivElement>(null);
	const [turned, setTurned] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				setTurned(true);
				observer.disconnect();
			},
			{ threshold: 0.35 },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	return (
		<section id="how" className={style.section}>
			<div className={style.tile}>
				<h2 className={style.title}>Private until the reveal</h2>
				<p className={style.body}>
					The room shows who has voted, not what they chose. Then every card turns at once.
				</p>

				<div ref={ref} className={`${style.table} ${turned ? style.turned : ""}`}>
					{HANDS.map((hand) => (
						<div key={hand.name} className={style.seat}>
							<div className={style.card}>
								<CardFace value={hand.vote} />
								<div className={style.back} aria-hidden="true">
									<CardBack />
								</div>
							</div>
							<p className={style.name}>{hand.name}</p>
						</div>
					))}
					<dl className={style.result}>
						<div>
							<dt>Average</dt>
							<dd>6.5</dd>
						</div>
						<div>
							<dt>Most picked</dt>
							<dd>5</dd>
						</div>
						<div>
							<dt>Agreement</dt>
							<dd>50%</dd>
						</div>
					</dl>
				</div>
			</div>
		</section>
	);
}
