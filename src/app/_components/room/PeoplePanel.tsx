import { Check, Eye, Hand } from "lucide-react";
import Monogram from "../shared/Monogram";
import style from "./PeoplePanel.module.css";

export interface Person {
	id: string;
	name: string;
	isYou: boolean;
	sittingOut: boolean;
	voted: boolean;
	/** The revealed vote, or null while hidden or if they did not vote. */
	vote: string | null;
}

interface Props {
	people: Person[];
	/** What the right-hand column shows: nothing between rounds, ticks while voting, then the votes. */
	round: "none" | "voting" | "revealed";
	onSitOut?: (sittingOut: boolean) => void;
}

function State({ person, round }: { person: Person; round: Props["round"] }) {
	if (person.sittingOut) return <span className={style.quiet}>Sitting out</span>;
	if (round === "none") return null;
	if (round === "revealed") {
		return person.vote === null ? (
			<span className={style.quiet}>No vote</span>
		) : (
			<span className={style.vote}>{person.vote}</span>
		);
	}
	return (
		<span className={`${style.tick} ${person.voted ? style.ticked : ""}`}>
			{person.voted && <Check size="0.8em" strokeWidth={3.5} aria-hidden="true" />}
			<span className="srOnly">{person.voted ? "Voted" : "Not voted yet"}</span>
		</span>
	);
}

export default function PeoplePanel({ people, round, onSitOut }: Props) {
	const voters = people.filter((p) => !p.sittingOut);
	const you = people.find((p) => p.isYou);

	return (
		<section className={style.panel} aria-label="People">
			<header className={style.head}>
				<h2 className={style.title}>People</h2>
				<span className={style.count}>
					{round === "voting" && voters.length > 0
						? `${voters.filter((p) => p.voted).length} of ${voters.length} voted`
						: people.length}
				</span>
			</header>
			<ul className={style.list}>
				{[...voters, ...people.filter((p) => p.sittingOut)].map((person) => (
					<li key={person.id} className={person.sittingOut ? style.out : undefined}>
						<Monogram name={person.name} className={style.avatar} />
						<span className={style.name}>
							{person.name}
							{person.isYou && <span className={style.you}> (you)</span>}
						</span>
						<State person={person} round={round} />
					</li>
				))}
			</ul>
			{onSitOut && you && (
				<div className={style.foot}>
					<button type="button" onClick={() => onSitOut(!you.sittingOut)}>
						{you.sittingOut ? <Hand size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
						{you.sittingOut ? "Join the voting" : "Sit out"}
					</button>
				</div>
			)}
		</section>
	);
}
