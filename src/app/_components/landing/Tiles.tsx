import { CSSProperties, ReactNode } from "react";
import { Play } from "lucide-react";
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

const SIZES = ["XS", "S", "M", "L", "XL"];

function Tile({ title, body, tone = "", children }: { title: string; body: string; tone?: string; children: ReactNode }) {
	return (
		<li className={`${style.tile} ${tone}`}>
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
								<CardFace value={size} />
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

				<Tile title="Your keyboard" body="Each card has a number. Press it and you have voted." tone={style.dark}>
					<div className={style.keys}>
						{["4", "5", "6"].map((key, index) => (
							<span key={key} className={style.keycap}>
								<span>{["$", "%", "^"][index]}</span>
								<span>{key}</span>
							</span>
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
