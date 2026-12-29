import { CSSProperties, ReactNode } from "react";
import { Check, Link2 } from "lucide-react";
import Reveal from "../shared/Reveal";
import section from "./Section.module.css";
import style from "./HowItWorks.module.css";

const later = (ms: number) => ({ "--t": `${ms}ms` }) as CSSProperties;

const STEPS: { title: string; body: string; visual: ReactNode }[] = [
	{
		title: "Create a room",
		body: "Name the session and pick a deck. Your room is ready instantly with a link to share.",
		visual: (
			<div className={style.card}>
				<p className={style.cardTitle}>Sprint 24 planning</p>
				<div className={style.miniDeck}>
					{["1", "2", "3", "5", "8"].map((value, index) => (
						<span key={value} className={style.pop} style={later(200 + index * 110)}>
							{value}
						</span>
					))}
				</div>
			</div>
		),
	},
	{
		title: "Share the link",
		body: "Teammates open the link and join with just a display name. No accounts, no installs.",
		visual: (
			<div className={style.card}>
				<p className={style.linkRow}>
					<Link2 size={15} /> pokerpoint.co.uk/app
				</p>
				<div className={style.people}>
					{["A", "M", "S", "J"].map((initial, index) => (
						<span key={initial} className={style.pop} style={later(300 + index * 220)}>
							{initial}
						</span>
					))}
				</div>
			</div>
		),
	},
	{
		title: "Vote together",
		body: "Set the ticket and everyone picks a card. You see who has voted the moment they do.",
		visual: (
			<ul className={`${style.card} ${style.voters}`}>
				{["Alex", "Mara", "Sam"].map((name, index) => (
					<li key={name}>
						{name}
						<span className={style.tick}>
							<span className={`${style.tickDone} ${style.pop}`} style={later(400 + index * 420)}>
								<Check size={12} strokeWidth={3} />
							</span>
						</span>
					</li>
				))}
			</ul>
		),
	},
	{
		title: "Reveal and align",
		body: "Flip the cards to see the spread and the average, discuss outliers and lock it in.",
		visual: (
			<div className={`${style.card} ${style.result}`}>
				<span className={`${style.big} ${style.pop}`} style={later(300)}>
					5
				</span>
				<span className={style.meter}>
					<span style={later(500)} />
				</span>
				<span className={style.agreed}>Most picked</span>
			</div>
		),
	},
];

export default function HowItWorks() {
	return (
		<section id="how" className={section.page}>
			<div className={`container ${section.section}`}>
				<div className={section.split}>
					<Reveal variant="blur">
						<h2 className={section.heading}>
							From backlog
							<br />
							to estimate.
						</h2>
					</Reveal>
					<Reveal delay={120}>
						<p className={section.lead}>Four steps, no setup and no accounts.</p>
					</Reveal>
				</div>

				<ol className={style.steps}>
					{STEPS.map((step, index) => (
						<Reveal as="li" key={step.title} className={style.step}>
							<div className={style.track} aria-hidden="true">
								<span className={style.node}>{index + 1}</span>
								{index < STEPS.length - 1 && (
									<span className={style.line}>
										<span />
									</span>
								)}
							</div>
							<div className={style.tile}>
								<div className={style.visual} aria-hidden="true">
									{step.visual}
								</div>
								<h3 className={style.title}>{step.title}</h3>
								<p className={style.body}>{step.body}</p>
							</div>
						</Reveal>
					))}
				</ol>
			</div>
		</section>
	);
}
