import { CSSProperties } from "react";
import { ChevronRight } from "lucide-react";
import Button from "../shared/Button";
import style from "./Hero.module.css";

const LINES = ["Planning poker,", "without the friction."];

/** Headline words that rise out of a blur one after another. */
function Words({ text, start }: { text: string; start: number }) {
	return text.split(" ").map((word, index) => (
		<span key={word}>
			<span className={style.word} style={{ "--delay": `${start + index * 90}ms` } as CSSProperties}>
				{word}
			</span>{" "}
		</span>
	));
}

export default function Hero() {
	return (
		<section className={style.section}>
			<div className={style.blobs} aria-hidden="true">
				<span className={style.blob} />
				<span className={style.blob} />
				<span className={style.blob} />
			</div>

			<div className={`container ${style.inner}`}>
				<h1 className={style.title}>
					<Words text={LINES[0]} start={80} />
					<br />
					<Words text={LINES[1]} start={280} />
				</h1>
				<p className={style.lead}>
					Estimate story points together, in real time. Open a room, share the link and agree on a
					number.
				</p>
				<div className={style.cta}>
					<Button href="/app/" size="lg">
						Start a room
					</Button>
					<Button href="#how" variant="link" size="lg">
						See how it works <ChevronRight size={18} aria-hidden="true" />
					</Button>
				</div>
				<p className={style.fineprint}>Free and open source. No sign-up.</p>
			</div>
		</section>
	);
}
