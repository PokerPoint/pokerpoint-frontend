import { Summary } from "@/lib/results";
import style from "./Results.module.css";

/** Shows 5 rather than 5.0, and 5.3 rather than 5.25. */
const short = (n: number) => String(Math.round(n * 10) / 10);

export default function Results({ summary }: { summary: Summary }) {
	const { total, average, top, agreement, groups } = summary;

	if (total === 0) {
		return <p className={style.none}>Nobody voted this round.</p>;
	}

	const most = Math.max(...groups.map((g) => g.names.length));

	return (
		<div className={style.results}>
			<dl className={style.stats}>
				{average !== null && (
					<div>
						<dt>Average</dt>
						<dd>{short(average)}</dd>
					</div>
				)}
				<div>
					<dt>{top.length > 1 ? "Tied" : "Most picked"}</dt>
					<dd>{top.length > 3 ? "No clear pick" : top.join(", ")}</dd>
				</div>
				<div>
					<dt>Agreement</dt>
					<dd>{agreement}%</dd>
				</div>
			</dl>
			<ul className={style.bars}>
				{groups.map((group) => (
					<li key={group.value}>
						<span className={style.value}>{group.value}</span>
						<span className={style.track} aria-hidden="true">
							<span
								className={group.names.length === most && top.length === 1 ? style.top : undefined}
								style={{ width: `${(group.names.length / total) * 100}%` }}
							/>
						</span>
						<span className={style.names}>{group.names.join(", ")}</span>
					</li>
				))}
			</ul>
		</div>
	);
}
