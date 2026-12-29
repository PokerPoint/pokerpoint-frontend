"use client";

import { useMemo } from "react";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { RevealedVote } from "@/lib/types";
import style from "./RevealResults.module.css";

interface Props {
	votes: RevealedVote[];
	displayNameFor: (userId: string) => string;
}

/** Numbers in ascending order, then everything else in the order it was first seen. */
function byDeckOrder(a: string, b: string) {
	const x = Number(a);
	const y = Number(b);
	if (Number.isNaN(x) && Number.isNaN(y)) return 0;
	if (Number.isNaN(x)) return 1;
	if (Number.isNaN(y)) return -1;
	return x - y;
}

export default function RevealResults({ votes, displayNameFor }: Props) {
	const summary = useMemo(() => {
		const counts: Record<string, number> = {};
		const groups: Record<string, string[]> = {};
		const numeric: number[] = [];

		votes.forEach(({ vote, userId }) => {
			const name = displayNameFor(userId);
			if (!name) return;
			counts[vote] = (counts[vote] ?? 0) + 1;
			groups[vote] = groups[vote] ?? [];
			groups[vote].push(name);
			const asNumber = Number(vote);
			if (!Number.isNaN(asNumber) && vote.trim() !== "") numeric.push(asNumber);
		});

		const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
		const entries = Object.entries(counts);
		const top = entries.reduce<[string, number] | null>(
			(best, current) => (best === null || current[1] > best[1] ? current : best),
			null,
		);
		const average =
			numeric.length > 0 ? numeric.reduce((sum, n) => sum + n, 0) / numeric.length : null;
		const agreement = top && total > 0 ? Math.round((top[1] / total) * 100) : 0;

		return {
			total,
			groups: Object.entries(groups).sort((a, b) => byDeckOrder(a[0], b[0])),
			chartData: entries
				.map(([name, count]) => ({ name, count, top: count === top?.[1] }))
				.sort((a, b) => byDeckOrder(a.name, b.name)),
			consensus: top ? top[0] : "-",
			average,
			agreement,
		};
	}, [votes, displayNameFor]);

	return (
		<div className={style.wrap}>
			<div className={style.stats}>
				<div className={style.stat}>
					<span className={`${style.statValue} ${style.statMain}`}>
						{summary.average !== null ? summary.average.toFixed(1) : "-"}
					</span>
					<span className={style.statLabel}>Average</span>
				</div>
				<div className={style.stat}>
					<span className={style.statValue}>{summary.consensus}</span>
					<span className={style.statLabel}>Most picked</span>
				</div>
				<div className={style.stat}>
					<span className={style.statValue}>{summary.agreement}%</span>
					<span className={style.statLabel}>Agreement</span>
				</div>
			</div>

			<div className={style.chart}>
				<ResponsiveContainer width="100%" height={Math.max(120, summary.chartData.length * 44)}>
					<BarChart
						data={summary.chartData}
						layout="vertical"
						margin={{ top: 0, right: 16, bottom: 0, left: 0 }}
					>
						<XAxis type="number" hide allowDecimals={false} />
						<YAxis
							type="category"
							dataKey="name"
							width={44}
							tickLine={false}
							axisLine={false}
							tick={{ fill: "currentColor", fontWeight: 600 }}
						/>
						<Tooltip
							cursor={false}
							contentStyle={{
								background: "var(--surface)",
								border: "1px solid var(--line)",
								borderRadius: "12px",
								color: "var(--ink)",
							}}
							labelStyle={{ color: "var(--ink)" }}
							itemStyle={{ color: "var(--ink)" }}
							formatter={(value: number) => [`${value} vote${value === 1 ? "" : "s"}`, "Votes"]}
						/>
						<Bar dataKey="count" radius={[8, 8, 8, 8]} barSize={26}>
							{summary.chartData.map((entry) => (
								<Cell key={entry.name} fill={entry.top ? "var(--accent-bright)" : "var(--bar)"} />
							))}
						</Bar>
					</BarChart>
				</ResponsiveContainer>
			</div>

			<ul className={style.breakdown}>
				{summary.groups.map(([vote, names]) => (
					<li key={vote} className={style.group}>
						<span className={style.groupVote}>{vote}</span>
						<span className={style.voters}>{names.join(", ")}</span>
						<span className={style.groupCount}>
							{names.length} vote{names.length === 1 ? "" : "s"}
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}
