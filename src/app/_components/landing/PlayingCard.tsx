import Mark from "../shared/Mark";
import style from "./PlayingCard.module.css";

/**
 * A printed estimation card: the value large in the middle, and in two corners.
 * Use covered for a card that others overlap, so no half-hidden letters show.
 */
export function CardFace({ value, covered = false }: { value: string; covered?: boolean }) {
	return (
		<span className={style.face}>
			<span className={style.corner}>{value}</span>
			{!covered && <span className={style.value}>{value}</span>}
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
