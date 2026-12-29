import Link from "next/link";
import Mark from "./Mark";
import style from "./Logo.module.css";

/** The mark and wordmark, without a link. */
export function Wordmark() {
	return (
		<span className={style.logo}>
			<Mark className={style.mark} />
			<span>
				poker<span className={style.point}>point</span>
			</span>
		</span>
	);
}

interface Props {
	href?: string;
	className?: string;
}

export default function Logo({ href = "/", className }: Props) {
	return (
		<Link href={href} className={[style.link, className].filter(Boolean).join(" ")} aria-label="PokerPoint home">
			<Wordmark />
		</Link>
	);
}
