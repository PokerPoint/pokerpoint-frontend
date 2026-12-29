"use client";

import { CSSProperties, useEffect, useRef } from "react";
import { CardBack, CardFace } from "./PlayingCard";
import style from "./CardTurn.module.css";

const HANDS = [
	{ name: "Alex", vote: "5" },
	{ name: "Mara", vote: "5" },
	{ name: "Sam", vote: "13" },
	{ name: "Jin", vote: "3" },
];

/** Four face-down cards that turn over as the page scrolls. --p runs from 0 to 1 while the scene is pinned. */
export default function CardTurn() {
	const ref = useRef<HTMLElement>(null);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		let frame = 0;
		const update = () => {
			frame = 0;
			const { top, bottom, height } = el.getBoundingClientRect();
			// 28px is the middle of the header.
			document.documentElement.toggleAttribute("data-nav-dark", top <= 28 && bottom > 28);
			if (still) return;
			const travel = height - window.innerHeight;
			el.style.setProperty("--p", Math.min(1, Math.max(0, -top / travel)).toFixed(4));
		};
		const onScroll = () => {
			frame ||= requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
			cancelAnimationFrame(frame);
			document.documentElement.removeAttribute("data-nav-dark");
		};
	}, []);

	return (
		<section id="how" ref={ref} className={style.section}>
			<div className={style.pin}>
				<div className={style.copy}>
					<h2 className={`${style.title} ${style.before}`}>Nobody sees your card until the reveal.</h2>
					<p className={`${style.title} ${style.after}`}>Then you talk to Sam.</p>
				</div>
				<div className={style.table}>
					{HANDS.map((hand, index) => (
						<div key={hand.name} className={style.seat} style={{ "--i": index } as CSSProperties}>
							<div className={style.card}>
								<div className={style.front}>
									<CardFace value={hand.vote} />
								</div>
								<div className={style.back} aria-hidden="true">
									<CardBack />
								</div>
							</div>
							<p className={style.name}>{hand.name}</p>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
