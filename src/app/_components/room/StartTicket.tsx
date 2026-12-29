"use client";

import { FormEvent, useState } from "react";
import Button from "../shared/Button";
import field from "../shared/Field.module.css";
import style from "./StartTicket.module.css";

interface Props {
	busy: boolean;
	onStart: (text: string) => void;
}

/** The owner's first step in an empty room, and the last one when the list runs out. */
export default function StartTicket({ busy, onStart }: Props) {
	const [text, setText] = useState("");

	function submit(event: FormEvent) {
		event.preventDefault();
		if (text.trim()) onStart(text.trim());
	}

	return (
		<form className={style.form} onSubmit={submit}>
			<input
				className={field.input}
				value={text}
				onChange={(event) => setText(event.target.value)}
				placeholder="Ticket name or number"
				aria-label="Ticket to estimate"
				autoFocus
			/>
			<Button type="submit" disabled={busy || !text.trim()}>
				{busy ? "Starting" : "Start voting"}
			</Button>
		</form>
	);
}
