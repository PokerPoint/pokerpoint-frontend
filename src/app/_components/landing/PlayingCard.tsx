import Mark from "../shared/Mark";
import style from "./PlayingCard.module.css";

/** A printed estimation card: the value large in the middle, and in two corners. */
export function CardFace({ value }: { value: string }) {
	return (
		<span className={style.face}>
			<span className={style.corner}>{value}</span>
			<span className={style.value}>{value}</span>
			<span className={`${style.corner} ${style.cornerEnd}`}>{value}</span>
		</span>
	);
}

export function CardBack() {
	return (
		<span className={`${style.face} ${style.back}`}>
			<Mark className={style.mark} />
		</span>
	);
}
