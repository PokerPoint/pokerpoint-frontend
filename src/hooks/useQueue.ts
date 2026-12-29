"use client";

import { useCallback, useEffect, useState } from "react";
import { limits } from "@/lib/config";
import { generateUUID, storage } from "@/lib/storage";
import { Queue, Ticket } from "@/lib/types";

const EMPTY: Queue = { tickets: [], currentId: null };

/** The owner's ticket list. Kept in this browser, so a refresh does not lose it. */
export function useQueue(roomId: string) {
	const [queue, setQueue] = useState<Queue>(() => storage.getQueue(roomId) ?? EMPTY);

	useEffect(() => {
		if (queue !== EMPTY) storage.setQueue(roomId, queue);
	}, [roomId, queue]);

	const add = useCallback((texts: string[]): Ticket[] => {
		const created = texts.map((text) => ({
			id: generateUUID(),
			text: text.slice(0, limits.ticket).trim(),
			estimate: null,
		}));
		setQueue((prev) => ({ ...prev, tickets: [...prev.tickets, ...created] }));
		return created;
	}, []);

	const remove = useCallback((id: string) => {
		setQueue((prev) => ({ ...prev, tickets: prev.tickets.filter((t) => t.id !== id) }));
	}, []);

	const move = useCallback((from: number, to: number) => {
		setQueue((prev) => {
			if (from === to || !prev.tickets[from] || !prev.tickets[to]) return prev;
			const tickets = [...prev.tickets];
			tickets.splice(to, 0, ...tickets.splice(from, 1));
			return { ...prev, tickets };
		});
	}, []);

	const setCurrent = useCallback((id: string) => {
		setQueue((prev) => ({ ...prev, currentId: id }));
	}, []);

	const setEstimate = useCallback((id: string, estimate: string | null) => {
		setQueue((prev) => ({
			...prev,
			tickets: prev.tickets.map((t) => (t.id === id ? { ...t, estimate } : t)),
		}));
	}, []);

	return { ...queue, add, remove, move, setCurrent, setEstimate };
}

export type UseQueue = ReturnType<typeof useQueue>;
