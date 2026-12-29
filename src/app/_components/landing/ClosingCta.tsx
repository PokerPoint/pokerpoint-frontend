import Button from "../shared/Button";
import Reveal from "../shared/Reveal";
import style from "./ClosingCta.module.css";

export default function ClosingCta() {
	return (
		<section className={style.section}>
			<Reveal variant="scale" className={`aura ${style.panel}`}>
				<span className={style.blob} aria-hidden="true" />
				<h2 className={style.title}>Ready when your team is.</h2>
				<p className={style.sub}>Your room is one name away.</p>
				<Button href="/app/" size="lg" className={style.button}>
					Start a room
				</Button>
			</Reveal>
		</section>
	);
}
