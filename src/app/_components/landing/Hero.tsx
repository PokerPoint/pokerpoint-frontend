import Button from "../shared/Button";
import Stage from "./Stage";
import style from "./Hero.module.css";

export default function Hero() {
	return (
		<section className={style.section}>
			<div className={`container ${style.copy}`}>
				<h1 className={style.title}>Everyone picks a card.</h1>
				<p className={style.lead}>Free planning poker for agile teams, in the browser.</p>
				<div className={style.cta}>
					<Button href="/app/" size="lg">
						Start a room
					</Button>
				</div>
			</div>
			<Stage />
		</section>
	);
}
