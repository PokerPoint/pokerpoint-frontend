import { useId } from "react";

/** The front card. The back card is cut away around it, so the gap shows whatever is behind the mark. */
const FRONT = { x: 12.7, y: 6.6, width: 14.6, height: 20.4, rx: 3.5, transform: "rotate(10 20 16.8)" };
const BACK = { x: 4.1, y: 5.2, width: 14.6, height: 20.4, rx: 3.5, transform: "rotate(-13 11.4 15.4)" };

/**
 * The PokerPoint mark: a hand of two cards, with the point on the front one.
 * Takes the current text colour. Keep in sync with public/icon.svg.
 */
export default function Mark({ className }: { className?: string }) {
	const id = useId();
	return (
		<svg viewBox="1 3 29 27" className={className} aria-hidden="true">
			<mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32">
				<rect width="32" height="32" fill="#fff" />
				<rect {...FRONT} fill="#000" stroke="#000" strokeWidth="3.6" />
			</mask>
			<g mask={`url(#${id})`}>
				<rect {...BACK} fill="currentColor" opacity="0.45" />
			</g>
			<rect {...FRONT} fill="currentColor" />
			<circle cx="20" cy="16.8" r="4.1" fill="var(--accent)" />
		</svg>
	);
}
