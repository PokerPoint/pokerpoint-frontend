import { Summary } from "@/lib/results";
import style from "./Results.module.css";

/** Shows 5 rather than 5.0, and 5.3 rather than 5.25. */
const short = (n: number) => String(Math.round(n * 10) / 10);

/** The numbers behind the round, then the votes grouped by value. */
export default function Results({ summary }: { summary: Summary }) {
	const { total, average, top, agreement, groups } = summary;

	if (total === 0) {
		return <p className={style.none}>Nobody voted this round.</p>;
	}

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
			<table className={style.groups}>
				<caption className="srOnly">Votes grouped by value</caption>
				<thead className="srOnly">
					<tr>
						<th scope="col">Value</th>
						<th scope="col">Picked by</th>
						<th scope="col">Votes</th>
					</tr>
				</thead>
				<tbody>
					{groups.map((group) => (
						<tr key={group.value} className={top.length === 1 && top[0] === group.value ? style.top : undefined}>
							<th scope="row">
								<span>{group.value}</span>
							</th>
							<td>{group.names.join(", ")}</td>
							<td>{group.names.length === 1 ? "1 vote" : `${group.names.length} votes`}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
