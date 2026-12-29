import { ChevronRight } from "lucide-react";
import Button from "../shared/Button";
import Reveal from "../shared/Reveal";
import section from "./Section.module.css";
import style from "./Free.module.css";

export default function Free() {
	return (
		<section className={section.page}>
			<div className={`container ${section.section} ${style.inner}`}>
				<Reveal variant="blur">
					<h2 className={style.title}>
						Free.
						<br />
						Forever.
					</h2>
				</Reveal>
				<Reveal delay={150}>
					<p className={style.line}>Unlimited rooms. Unlimited people. Open source.</p>
				</Reveal>
				<Reveal delay={250}>
					<Button href="https://github.com/PokerPoint" variant="link" size="lg">
						View it on GitHub <ChevronRight size={18} aria-hidden="true" />
					</Button>
				</Reveal>
			</div>
		</section>
	);
}
