import style from "./Facts.module.css";

const FACTS = [
	{ title: "Free", body: "No paid plan, no limits on rooms or people." },
	{ title: "Open source", body: "MIT licensed. Read it, fork it, send a fix.", href: "https://github.com/PokerPoint" },
	{ title: "Gone in 8 hours", body: "Rooms, names and votes delete themselves." },
];

export default function Facts() {
	return (
		<section className={style.section}>
			<ul className={`container ${style.list}`}>
				{FACTS.map((fact) => (
					<li key={fact.title}>
						<h2 className={style.title}>{fact.title}</h2>
						<p className={style.body}>
							{fact.body}
							{fact.href && (
								<>
									{" "}
									<a href={fact.href}>GitHub</a>
								</>
							)}
						</p>
					</li>
				))}
			</ul>
		</section>
	);
}
