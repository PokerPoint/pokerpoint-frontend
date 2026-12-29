"use client";

import { FormEvent, useState } from "react";
import { ArrowUp, Copy, Download, Play, Plus, X } from "lucide-react";
import Button from "../shared/Button";
import { useToast } from "../shared/Toast";
import { UseQueue } from "@/hooks/useQueue";
import { Ticket } from "@/lib/types";
import style from "./TicketQueue.module.css";

interface Props {
	queue: UseQueue;
	currentId: string | null;
	busy: boolean;
	onStart: (ticket: Ticket) => void;
	onImport: () => void;
}

export default function TicketQueue({ queue, currentId, busy, onStart, onImport }: Props) {
	const { notify } = useToast();
	const [draft, setDraft] = useState("");
	const [dragging, setDragging] = useState<number | null>(null);
	const { tickets } = queue;
	const estimated = tickets.filter((t) => t.estimate !== null);
	const lines = draft.split("\n").map((line) => line.trim()).filter(Boolean);

	function add(event: FormEvent) {
		event.preventDefault();
		if (lines.length === 0) return;
		queue.add(lines);
		setDraft("");
	}

	async function copy() {
		try {
			await navigator.clipboard.writeText(estimated.map((t) => `${t.text}: ${t.estimate}`).join("\n"));
			notify("Estimates copied", "success");
		} catch {
			notify("Your browser blocked copying", "error");
		}
	}

	return (
		<section className={style.panel} aria-label="Tickets">
			<header className={style.head}>
				<h2 className={style.title}>Tickets</h2>
				{tickets.length > 0 && (
					<span className={style.progress}>
						{estimated.length} of {tickets.length} estimated
					</span>
				)}
			</header>

			<form className={style.add} onSubmit={add}>
				<label className={style.new}>
					<Plus aria-hidden="true" />
					<textarea
						className={style.draft}
						value={draft}
						rows={Math.min(8, Math.max(tickets.length > 0 ? 1 : 2, draft.split("\n").length))}
						onChange={(event) => setDraft(event.target.value)}
						placeholder={tickets.length > 0 ? "New ticket" : "Type or paste tickets, one per line"}
						aria-label="Tickets to add, one per line"
					/>
				</label>
				{lines.length > 0 && (
					<Button type="submit">{lines.length === 1 ? "Add ticket" : `Add ${lines.length} tickets`}</Button>
				)}
			</form>

			<div className={style.scroll}>
				{tickets.length > 0 && (
					<ol className={style.list}>
						{tickets.map((ticket, index) => {
							const current = ticket.id === currentId;
							return (
								<li
									key={ticket.id}
									draggable
									onDragStart={() => setDragging(index)}
									onDragEnter={() => {
										if (dragging === null || dragging === index) return;
										queue.move(dragging, index);
										setDragging(index);
									}}
									onDragOver={(event) => event.preventDefault()}
									onDragEnd={() => setDragging(null)}
									className={`${style.row} ${current ? style.current : ""} ${dragging === index ? style.dragging : ""}`}
									aria-current={current || undefined}
								>
									<span className={`${style.mark} ${ticket.estimate !== null ? style.done : ""}`}>
										{ticket.estimate !== null && (
											<>
												<span className="srOnly">Estimated at </span>
												{ticket.estimate}
											</>
										)}
									</span>
									<span className={style.text} title={ticket.text}>
										{ticket.text}
									</span>
									<span className={style.actions}>
										{index > 0 && (
											<button type="button" aria-label={`Move ${ticket.text} up`} onClick={() => queue.move(index, index - 1)}>
												<ArrowUp size={15} />
											</button>
										)}
										{!current && (
											<button type="button" aria-label={`Vote on ${ticket.text}`} disabled={busy} onClick={() => onStart(ticket)}>
												<Play size={14} />
											</button>
										)}
										<button type="button" aria-label={`Remove ${ticket.text}`} onClick={() => queue.remove(ticket.id)}>
											<X size={15} />
										</button>
									</span>
								</li>
							);
						})}
					</ol>
				)}
			</div>

			<div className={style.foot}>
				<button type="button" onClick={onImport}>
					<Download size={16} aria-hidden="true" /> Import from Jira
				</button>
				{estimated.length > 0 && (
					<button type="button" onClick={copy}>
						<Copy size={15} aria-hidden="true" /> Copy estimates
					</button>
				)}
			</div>
		</section>
	);
}
