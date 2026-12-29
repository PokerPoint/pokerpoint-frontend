import style from "./Monogram.module.css";

const initials = (name: string) => {
	const words = name.trim().split(/\s+/);
	return (words[0].charAt(0) + (words.length > 1 ? words[words.length - 1].charAt(0) : "")).toUpperCase();
};

/** Someone's initials in a circle, as in Contacts. Size it with width, height and font-size. */
export default function Monogram({ name, className = "" }: { name: string; className?: string }) {
	return (
		<span className={`${style.monogram} ${className}`} aria-hidden="true">
			{initials(name)}
		</span>
	);
}
