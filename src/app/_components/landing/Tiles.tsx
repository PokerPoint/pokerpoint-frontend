import { CSSProperties, ReactNode } from "react";
import { Play } from "lucide-react";
import { cardPresets } from "@/lib/config";
import { Phone } from "./Devices";
import { CardFace } from "./PlayingCard";
import style from "./Tiles.module.css";

const TICKETS = [
	{ key: "PROJ-128", summary: "Checkout refactor" },
	{ key: "PROJ-131", summary: "Rate-limit the public API" },
	{ key: "PROJ-134", summary: "Onboarding empty states" },
	{ key: "PROJ-140", summary: "Move webhooks to a queue" },
	{ key: "PROJ-142", summary: "Retry failed payments" },
];

/** The key shown being pressed, by position in the deck. */
const PRESSED = 4;

const SIZES = ["XS", "S", "M", "L", "XL"];

function Tile({ title, body, children }: { title: string; body: string; children: ReactNode }) {
	return (
		<li className={style.tile}>
			<h3 className={style.title}>{title}</h3>
			<p className={style.body}>{body}</p>
			<div className={style.visual} aria-hidden="true">
				{children}
			</div>
		</li>
	);
}

export default function Tiles() {
	return (
		<section id="features" className={style.section}>
			<h2 className="srOnly">Features</h2>
			<ul className={style.grid}>
				<Tile title="Your deck" body="Fibonacci, t-shirt sizes, or anything you can type.">
					<div className={style.fan}>
						{SIZES.map((size, index) => (
							<div key={size} className={style.fanCard} style={{ "--n": index - 2 } as CSSProperties}>
								<CardFace value={size} covered={index < SIZES.length - 1} />
							</div>
						))}
					</div>
				</Tile>

				<Tile title="Your Jira" body="Run a JQL query, then put a ticket to the vote.">
					<div className={style.window}>
						<div className={style.query}>
							<span>project = PROJ AND sprint in futureSprints()</span>
						</div>
						{TICKETS.map((ticket) => (
							<div key={ticket.key} className={style.ticket}>
								<span className={style.key}>{ticket.key}</span>
								<span className={style.summary}>{ticket.summary}</span>
								<span className={style.vote}>
									<Play size={11} fill="currentColor" /> Vote
								</span>
							</div>
						))}
					</div>
				</Tile>

				<Tile title="Your keyboard" body="Press 1 for the first card, 2 for the second, and so on.">
					<div className={style.keyboard}>
						{cardPresets.fibonacci.map((value, index) => (
							<div key={value} className={`${style.pair} ${index === PRESSED ? style.pressed : ""}`}>
								<span className={style.miniCard}>{value}</span>
								<span className={style.keycap}>{index + 1}</span>
							</div>
						))}
					</div>
				</Tile>

				<Tile title="Not your email" body="Open the link and type a name. There is no account to make.">
					<div className={style.phone}>
						<Phone>
							<div className={style.join}>
								<p className={style.joinTitle}>Join a room</p>
								<p className={style.joinLabel}>Your name</p>
								<p className={style.joinField}>Mara</p>
								<p className={style.joinButton}>Join room</p>
							</div>
						</Phone>
					</div>
				</Tile>
			</ul>
		</section>
	);
}
