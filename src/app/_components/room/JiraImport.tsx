"use client";

import { FormEvent, useState } from "react";
import Button from "../shared/Button";
import Modal from "../shared/Modal";
import { startJiraSignIn } from "@/lib/jira";
import { storage } from "@/lib/storage";
import { JiraTicket } from "@/lib/types";
import field from "../shared/Field.module.css";
import style from "./JiraImport.module.css";

interface Props {
	roomId: string;
	tickets: JiraTicket[] | null;
	error: string | null;
	busy: boolean;
	onFetch: (jql: string) => void;
	onAdd: (texts: string[]) => void;
	onClose: () => void;
}

export default function JiraImport({ roomId, tickets, error, busy, onFetch, onAdd, onClose }: Props) {
	const [linked] = useState(() => storage.isJiraLinked(roomId));
	const [jql, setJql] = useState("");
	const [skipped, setSkipped] = useState<Set<string>>(new Set());
	const chosen = tickets?.filter((t) => !skipped.has(t.key)) ?? [];

	function fetchTickets(event: FormEvent) {
		event.preventDefault();
		setSkipped(new Set());
		if (jql.trim()) onFetch(jql.trim());
	}

	function toggle(key: string) {
		setSkipped((prev) => {
			const next = new Set(prev);
			if (!next.delete(key)) next.add(key);
			return next;
		});
	}

	if (!linked) {
		return (
			<Modal title="Import from Jira" onClose={onClose}>
				<p className={style.note}>
					Sign in to Jira to fetch tickets with a JQL query. You will come straight back to this room, and
					your ticket list will still be here.
				</p>
				<Button onClick={() => startJiraSignIn(roomId)}>Continue to Jira</Button>
			</Modal>
		);
	}

	return (
		<Modal title="Import from Jira" onClose={onClose}>
			<form className={style.query} onSubmit={fetchTickets}>
				<input
					className={`${field.input} ${style.jql}`}
					value={jql}
					onChange={(event) => setJql(event.target.value)}
					placeholder="project = PROJ AND status = 'To Do'"
					aria-label="JQL query"
					autoFocus
				/>
				<Button type="submit" disabled={busy || !jql.trim()}>
					{busy ? "Fetching" : "Fetch"}
				</Button>
			</form>

			<div role="status">
				{error && (
					<p className={style.note}>
						{error}{" "}
						<button type="button" onClick={() => startJiraSignIn(roomId)}>
							Sign in to Jira
						</button>
					</p>
				)}
				{tickets?.length === 0 && (
					<p className={style.note}>
						Jira returned no tickets. Check the query, or{" "}
						<button type="button" onClick={() => startJiraSignIn(roomId)}>
							sign in to Jira again
						</button>{" "}
						if it has been a while.
					</p>
				)}
			</div>

			{tickets && tickets.length > 0 && (
				<>
					<ul className={style.list}>
						{tickets.map((ticket) => (
							<li key={ticket.key}>
								<label className={style.ticket}>
									<input type="checkbox" checked={!skipped.has(ticket.key)} onChange={() => toggle(ticket.key)} />
									<span className={style.key}>{ticket.key}</span>
									<span className={style.summary}>{ticket.summary}</span>
								</label>
							</li>
						))}
					</ul>
					<Button
						type="button"
						disabled={chosen.length === 0}
						onClick={() => onAdd(chosen.map((t) => `${t.key}: ${t.summary}`))}
					>
						Add {chosen.length} {chosen.length === 1 ? "ticket" : "tickets"}
					</Button>
				</>
			)}
		</Modal>
	);
}
