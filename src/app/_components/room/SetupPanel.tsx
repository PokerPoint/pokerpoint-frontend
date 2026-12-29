"use client";

import { FormEvent, useState } from "react";
import Button from "../shared/Button";
import { cardPresets, parseRoomId } from "@/lib/config";
import { LastRoom } from "@/lib/types";
import field from "../shared/Field.module.css";
import style from "./SetupPanel.module.css";

interface Props {
	/** Set when someone arrives from an invite link. */
	invitedTo: string;
	defaultName: string;
	lastRoom: LastRoom | null;
	onCreate: (roomName: string, cards: string[], displayName: string) => Promise<void>;
	onJoin: (roomId: string, displayName: string) => Promise<void>;
}

const DECKS = [
	{ id: "fibonacci", label: "Fibonacci", cards: cardPresets.fibonacci },
	{ id: "tShirt", label: "T-shirt sizes", cards: cardPresets.tShirt },
	{ id: "custom", label: "Your own", cards: null },
];

const PREVIEW_LIMIT = 13;

/** Splits on commas and drops repeats, because two identical cards cannot be told apart. */
const parseCards = (raw: string) => [...new Set(raw.split(",").map((c) => c.trim()).filter(Boolean))];

export default function SetupPanel({ invitedTo, defaultName, lastRoom, onCreate, onJoin }: Props) {
	const [mode, setMode] = useState<"create" | "join">(invitedTo ? "join" : "create");
	const [displayName, setDisplayName] = useState(defaultName);
	const [roomName, setRoomName] = useState("");
	const [deckId, setDeckId] = useState("fibonacci");
	const [custom, setCustom] = useState("");
	const [link, setLink] = useState(invitedTo);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const invited = invitedTo !== "" && link === invitedTo;
	const cards = DECKS.find((d) => d.id === deckId)?.cards ?? parseCards(custom);
	const ready =
		displayName.trim() !== "" && (mode === "join" ? link.trim() !== "" : roomName.trim() !== "" && cards.length > 1);

	async function run(action: () => Promise<void>) {
		setBusy(true);
		setError(null);
		try {
			await action();
		} catch (problem) {
			setError(problem instanceof Error ? problem.message : "Something went wrong. Please try again.");
			setBusy(false);
		}
	}

	function submit(event: FormEvent) {
		event.preventDefault();
		const name = displayName.trim();
		void run(() =>
			mode === "join" ? onJoin(parseRoomId(link), name) : onCreate(roomName.trim(), cards, name),
		);
	}

	function switchTo(nextMode: "create" | "join") {
		setMode(nextMode);
		setError(null);
		if (nextMode === "join" && !invitedTo) setLink("");
	}

	return (
		<div className={style.wrap}>
			<h1 className={style.title}>
				{mode === "create" ? "Create a room" : invited ? "You're invited" : "Join a room"}
			</h1>
			<p className={style.sub}>
				{mode === "create"
					? "You'll get a link to share with your team."
					: invited
						? "Add your name to take a seat."
						: "Paste the link your team shared."}
			</p>

			{mode === "create" && lastRoom && (
				<button
					type="button"
					className={style.rejoin}
					disabled={busy}
					onClick={() =>
						defaultName ? void run(() => onJoin(lastRoom.roomId, defaultName)) : (setLink(lastRoom.roomId), setMode("join"))
					}
				>
					<span>
						Go back to <strong>{lastRoom.roomName}</strong>
					</span>
					<span className={style.rejoinAction}>Rejoin</span>
				</button>
			)}

			<form className={`sheet ${style.card}`} onSubmit={submit}>
				{mode === "join" && !invited && (
					<label className={field.field}>
						<span className={field.label}>Room link</span>
						<input
							className={field.input}
							value={link}
							onChange={(event) => setLink(event.target.value)}
							placeholder="Paste the link or room ID"
							autoComplete="off"
							autoFocus
						/>
					</label>
				)}

				<label className={field.field}>
					<span className={field.label}>Your name</span>
					<input
						className={field.input}
						value={displayName}
						onChange={(event) => setDisplayName(event.target.value)}
						placeholder="Alex"
						maxLength={40}
						autoComplete="given-name"
						autoFocus={mode === "create" ? !defaultName : invited}
					/>
				</label>

				{mode === "create" && (
					<>
						<label className={field.field}>
							<span className={field.label}>Room name</span>
							<input
								className={field.input}
								value={roomName}
								onChange={(event) => setRoomName(event.target.value)}
								placeholder="Sprint 24 planning"
								maxLength={80}
								autoComplete="off"
								autoFocus={Boolean(defaultName)}
							/>
						</label>

						<fieldset className={style.decks}>
							<legend className={field.label}>Cards</legend>
							<div className={style.options}>
								{DECKS.map((deck) => (
									<label key={deck.id} className={style.option}>
										<input
											type="radio"
											name="deck"
											className="srOnly"
											checked={deckId === deck.id}
											onChange={() => setDeckId(deck.id)}
										/>
										{deck.label}
									</label>
								))}
							</div>
							{deckId === "custom" && (
								<input
									className={field.input}
									value={custom}
									onChange={(event) => setCustom(event.target.value)}
									placeholder="Values separated by commas: 1, 2, 4, 8"
									aria-label="Card values, separated by commas"
									autoComplete="off"
									autoFocus
								/>
							)}
							{cards.length > 0 && (
								<div className={style.preview} aria-hidden="true">
									{cards.slice(0, PREVIEW_LIMIT).map((value) => (
										<span key={value}>{value}</span>
									))}
									{cards.length > PREVIEW_LIMIT && <em>and {cards.length - PREVIEW_LIMIT} more</em>}
								</div>
							)}
						</fieldset>
					</>
				)}

				{error && (
					<p className={field.error} role="alert">
						{error}
					</p>
				)}

				<Button type="submit" size="lg" disabled={busy || !ready}>
					{mode === "create" ? (busy ? "Creating" : "Create room") : busy ? "Joining" : "Join room"}
				</Button>
			</form>

			<p className={style.swap}>
				{mode === "create" ? "Have an invite link?" : "Need your own room?"}{" "}
				<button type="button" onClick={() => switchTo(mode === "create" ? "join" : "create")}>
					{mode === "create" ? "Join a room" : "Create one"}
				</button>
			</p>
		</div>
	);
}
