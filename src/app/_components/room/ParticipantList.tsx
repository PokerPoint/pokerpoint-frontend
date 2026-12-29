import { Check } from "lucide-react";
import { Participant } from "@/lib/types";
import style from "./ParticipantList.module.css";

interface Props {
	participants: Participant[];
	votedUserIds: Set<string>;
	votingOpen: boolean;
}

export default function ParticipantList({ participants, votedUserIds, votingOpen }: Props) {
	const votedCount = participants.filter((p) => votedUserIds.has(p.userId)).length;

	return (
		<aside className={style.panel}>
			<header className={style.head}>
				<h2 className={style.title}>
					Team
				</h2>
				{votingOpen && (
					<span className={style.count}>
						{votedCount}/{participants.length} voted
					</span>
				)}
			</header>
			<ul className={style.list}>
				{participants.map((p) => {
					const voted = votedUserIds.has(p.userId);
					return (
						<li key={p.userId} className={style.row}>
							<span className={style.avatar} aria-hidden="true">{p.displayName.charAt(0).toUpperCase()}</span>
							<span className={style.name}>{p.displayName}</span>
							{votingOpen && (
								<span className={`${style.status} ${voted ? style.done : ""}`}>
									{voted && <Check size={13} strokeWidth={3} aria-hidden="true" />}
									<span className="srOnly">{voted ? "Voted" : "Not voted yet"}</span>
								</span>
							)}
						</li>
					);
				})}
				{participants.length === 0 && <li className={style.empty}>Waiting for people to join</li>}
			</ul>
		</aside>
	);
}
