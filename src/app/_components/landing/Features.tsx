import { ReactNode } from "react";
import { Play } from "lucide-react";
import Reveal from "../shared/Reveal";
import section from "./Section.module.css";
import style from "./Features.module.css";

function Tile({
	title,
	body,
	className = "",
	delay,
	children,
}: {
	title: string;
	body: string;
	className?: string;
	delay?: number;
	children: ReactNode;
}) {
	return (
		<Reveal as="li" delay={delay} className={className}>
			<div className={style.tile}>
				<div className={style.visual} aria-hidden="true">
					{children}
				</div>
				<div>
					<h3 className={style.title}>{title}</h3>
					<p className={style.body}>{body}</p>
				</div>
			</div>
		</Reveal>
	);
}

const HANDS = [
	{ name: "Alex", vote: "5" },
	{ name: "Mara", vote: "5" },
	{ name: "Sam", vote: "8" },
	{ name: "Jin", vote: "3" },
];

const SPREAD = [
	{ value: "3", count: 1 },
	{ value: "5", count: 2 },
	{ value: "8", count: 1 },
];

const TICKETS = [
	{ key: "PROJ-128", summary: "Checkout refactor" },
	{ key: "PROJ-131", summary: "Rate-limit the public API" },
	{ key: "PROJ-134", summary: "Onboarding empty states" },
];

const DECKS = [
	["1", "2", "3", "5", "8"],
	["XS", "S", "M", "L", "XL"],
	["1d", "2d", "1w", "2w", "?"],
];

export default function Features() {
	return (
		<section id="features">
			<div className={`container ${section.section}`}>
				<Reveal variant="blur">
					<h2 className={section.heading}>
						Everything the room needs.
						<br />
						Nothing it doesn&apos;t.
					</h2>
				</Reveal>

				<ul className={style.grid}>
					<Tile
						className={style.wide}
						title="Hidden until everyone is ready."
						body="See who has voted the moment they do, but not what. Nobody is anchored by the first number."
					>
						<div className={style.hands}>
							{HANDS.map((hand) => (
								<div key={hand.name} className={style.hand}>
									<div className={style.flip}>
										<span className={style.back} />
										<span className={style.front}>{hand.vote}</span>
									</div>
									<span className={style.handName}>{hand.name}</span>
								</div>
							))}
						</div>
					</Tile>

					<Tile delay={100} title="Vote from the keyboard." body="Press the number on a card to cast your vote.">
						<div className={style.keys}>
							{["1", "2", "3", "4", "5", "6"].map((key) => (
								<span key={key} className={`${style.keycap} ${key === "5" ? style.keyPressed : ""}`}>
									{key}
								</span>
							))}
						</div>
					</Tile>

					<Tile title="Bring your own deck." body="Fibonacci, t-shirt sizes, or any scale you can type.">
						<div className={style.decks}>
							{DECKS.map((deck) => (
								<div key={deck[0]} className={style.deck}>
									{deck.map((card) => (
										<span key={card}>{card}</span>
									))}
								</div>
							))}
						</div>
					</Tile>

					<Tile
						className={`${style.wide} ${style.dark}`}
						delay={100}
						title="Straight from Jira."
						body="Link Jira once, fetch tickets with any JQL query, and put one to the vote in a click."
					>
						<div className={style.jira}>
							<p className={style.jql}>project = PROJ AND status = &quot;To Do&quot;</p>
							{TICKETS.map((ticket) => (
								<div key={ticket.key} className={style.ticket}>
									<span className={style.ticketKey}>{ticket.key}</span>
									<span className={style.ticketText}>{ticket.summary}</span>
									<span className={style.ticketVote}>
										<Play size={12} /> Vote
									</span>
								</div>
							))}
						</div>
					</Tile>

					<Tile
						className={style.wide}
						title="The spread, not just a number."
						body="Reveal to see the average, how far the team agrees, and exactly who voted what."
					>
						<div className={style.spread}>
							<div>
								<p className={style.average}>5.3</p>
								<p className={style.averageLabel}>Average</p>
							</div>
							<div className={style.bars}>
								{SPREAD.map((bar) => (
									<div key={bar.value} className={style.barColumn}>
										<span className={`${style.bar} ${bar.count === 2 ? style.barTop : ""}`} />
										<span>{bar.value}</span>
									</div>
								))}
							</div>
						</div>
					</Tile>

					<Tile delay={100} title="No sign-up." body="Open the link, type a name, and you are in the room.">
						<div className={style.join}>
							<span className={style.joinField}>
								Alex
								<span className={style.caret} />
							</span>
							<span className={style.joinButton}>Join room</span>
						</div>
					</Tile>
				</ul>
			</div>
		</section>
	);
}
