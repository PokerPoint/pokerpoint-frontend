"use client";

import { useEffect } from "react";
import style from "./Hand.module.css";

interface Props {
	cards: string[];
	selected: string | null;
	onVote: (value: string) => void;
}

/** The deck, to vote with. Number keys pick the first nine cards. */
export default function Hand({ cards, selected, onVote }: Props) {
	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			// Ctrl, Alt and Cmd with a number are browser shortcuts, such as switching tabs.
			if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
			const target = event.target as HTMLElement;
			if (target.closest("input, textarea, select, [contenteditable], dialog")) return;
			const index = Number(event.key) - 1;
			if (cards[index] !== undefined) onVote(cards[index]);
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [cards, onVote]);

	return (
		<div className={style.hand} data-long={cards.length > 9 || undefined} role="group" aria-label="Your cards">
			{cards.map((value, index) => (
				<button
					key={value}
					type="button"
					aria-pressed={value === selected}
					className={`${style.card} ${value === selected ? style.selected : ""}`}
					onClick={() => onVote(value)}
				>
					{value}
					{index < 9 && (
						<span className={style.key} aria-hidden="true">
							{index + 1}
						</span>
					)}
				</button>
			))}
		</div>
	);
}
