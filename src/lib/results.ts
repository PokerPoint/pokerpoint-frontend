import { RevealedVote } from "./types";

export interface VoteGroup {
	value: string;
	names: string[];
}

export interface Summary {
	total: number;
	/** The mean of the numeric votes, or null when there are none. */
	average: number | null;
	/** The most picked value, or several when they tie. */
	top: string[];
	/** The share of voters who picked the most picked value, 0 to 100. */
	agreement: number;
	groups: VoteGroup[];
}

const asNumber = (value: string) => (value.trim() === "" ? NaN : Number(value));

/** Numbers in ascending order, then everything else in the order of the deck. */
function byDeckOrder(deck: string[]) {
	return (a: VoteGroup, b: VoteGroup) => {
		const x = asNumber(a.value);
		const y = asNumber(b.value);
		if (!Number.isNaN(x) && !Number.isNaN(y)) return x - y;
		if (Number.isNaN(x) && Number.isNaN(y)) return deck.indexOf(a.value) - deck.indexOf(b.value);
		return Number.isNaN(x) ? 1 : -1;
	};
}

export function summarise(votes: RevealedVote[], deck: string[]): Summary {
	const names = new Map<string, string[]>();
	votes.forEach(({ vote, name }) => names.set(vote, [...(names.get(vote) ?? []), name]));

	const groups = [...names].map(([value, voters]) => ({ value, names: voters })).sort(byDeckOrder(deck));
	const most = Math.max(0, ...groups.map((g) => g.names.length));
	const numeric = votes.map((v) => asNumber(v.vote)).filter((n) => !Number.isNaN(n));

	return {
		total: votes.length,
		average: numeric.length > 0 ? numeric.reduce((sum, n) => sum + n, 0) / numeric.length : null,
		top: groups.filter((g) => g.names.length === most).map((g) => g.value),
		agreement: votes.length > 0 ? Math.round((most / votes.length) * 100) : 0,
		groups,
	};
}
