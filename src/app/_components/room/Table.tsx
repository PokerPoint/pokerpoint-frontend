import { Plus } from "lucide-react";
import { CardBack, CardFace } from "../shared/PlayingCard";
import style from "./Table.module.css";

export interface Seat {
	id: string;
	name: string;
	voted: boolean;
	/** The revealed vote; null while hidden, or if they did not vote. */
	vote: string | null;
}

interface Props {
	seats: Seat[];
	/** Whether a round is running or has just been revealed; otherwise the places are simply empty. */
	revealed: boolean;
	onInvite?: () => void;
}

function describe(seat: Seat, revealed: boolean) {
	if (seat.vote !== null) return `voted ${seat.vote}`;
	if (revealed) return "did not vote";
	return seat.voted ? "has voted" : "has not voted";
}

/** Everyone in the room, each with their card: an empty place, then face down, then turned over. */
export default function Table({ seats, revealed, onInvite }: Props) {
	return (
		<ul className={style.table} data-size={seats.length > 12 ? "small" : undefined}>
			{seats.map((seat) => (
				<li key={seat.id} className={style.seat}>
					<div className={style.place} aria-hidden="true">
						{(seat.voted || seat.vote !== null) && (
							<div className={style.dealt}>
								<div className={`${style.card} ${seat.vote !== null ? style.faceUp : ""}`}>
									<div className={style.front}>{seat.vote !== null && <CardFace value={seat.vote} />}</div>
									<div className={style.back}>
										<CardBack />
									</div>
								</div>
							</div>
						)}
					</div>
					<span className={style.name}>{seat.name}</span>
					<span className="srOnly">{describe(seat, revealed)}</span>
				</li>
			))}
			{onInvite && (
				<li className={style.seat}>
					<button type="button" className={`${style.place} ${style.invite}`} onClick={onInvite}>
						<Plus size={22} aria-hidden="true" />
						<span className="srOnly">Copy the invite link</span>
					</button>
					<span className={`${style.name} ${style.inviteName}`} aria-hidden="true">
						Invite
					</span>
				</li>
			)}
		</ul>
	);
}
