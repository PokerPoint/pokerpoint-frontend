"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AppHeader from "../_components/room/AppHeader";
import SetupPanel from "../_components/room/SetupPanel";
import RoomSession from "../_components/room/RoomSession";
import Button from "../_components/shared/Button";
import Spinner from "../_components/shared/Spinner";
import { useToast } from "../_components/shared/Toast";
import { useRoom } from "@/hooks/useRoom";
import { readJiraReturn } from "@/lib/jira";
import { storage } from "@/lib/storage";
import { createRoom, roomExists } from "@/lib/api";
import { LastRoom } from "@/lib/types";
import style from "./page.module.css";

interface Entry {
	invitedTo: string;
	name: string;
	lastRoom: LastRoom | null;
}

const APP_PATH = "/app/";

export default function AppPage() {
	const room = useRoom();
	const { notify } = useToast();
	const { join, leave, roomId, roomName, status } = room;
	// What the setup screen starts from. Null until the browser has been asked.
	const [entry, setEntry] = useState<Entry | null>(null);
	const [fromJira, setFromJira] = useState(false);
	const [problem, setProblem] = useState<string | null>(null);
	const started = useRef(false);

	const enter = useCallback(
		(nextRoomId: string, name: string) => {
			window.history.replaceState(null, "", `${APP_PATH}?roomId=${encodeURIComponent(nextRoomId)}`);
			join(nextRoomId, name);
		},
		[join],
	);

	const checkAndEnter = useCallback(
		async (nextRoomId: string, name: string) => {
			if (!(await roomExists(nextRoomId))) {
				if (storage.getLastRoom()?.roomId === nextRoomId) storage.clearLastRoom();
				throw new Error("That room does not exist. Rooms close 8 hours after they are created.");
			}
			enter(nextRoomId, name);
		},
		[enter],
	);

	useEffect(() => {
		if (started.current) return;
		started.current = true;

		async function open() {
			const params = new URLSearchParams(window.location.search);
			const jira = readJiraReturn(window.location.hash);
			if (window.location.hash.includes("jira-")) {
				// Take Jira's one-time code out of the address bar and history.
				window.history.replaceState(null, "", APP_PATH);
			}
			const invitedTo = jira?.roomId ?? params.get("roomId") ?? "";
			const name = storage.getDisplayName();
			if (jira) {
				try {
					await jira.finish();
				} catch (error) {
					notify(error instanceof Error ? error.message : "Could not sign in to Jira.", "error");
				}
				setFromJira(true);
			}
			if (invitedTo && name) {
				try {
					await checkAndEnter(invitedTo, name);
				} catch (error) {
					setProblem(error instanceof Error ? error.message : "Could not join the room.");
				}
			}
			setEntry({ invitedTo, name, lastRoom: storage.getLastRoom() });
		}
		void open();
	}, [checkAndEnter, notify]);

	useEffect(() => {
		if (status === "closed" && storage.getLastRoom()?.roomId === roomId) storage.clearLastRoom();
	}, [status, roomId]);

	useEffect(() => {
		if (status === "joined" && roomId) storage.setLastRoom({ roomId, roomName });
	}, [status, roomId, roomName]);

	async function handleCreate(name: string, cards: string[], displayName: string) {
		const created = await createRoom(name, cards, storage.getUserUUID());
		enter(created.roomId, displayName);
	}

	function handleLeave() {
		leave();
		window.history.replaceState(null, "", APP_PATH);
		setFromJira(false);
		setProblem(null);
		setEntry({ invitedTo: "", name: storage.getDisplayName(), lastRoom: storage.getLastRoom() });
	}

	if (status === "joined" && roomId) {
		return (
			<div className={style.app} data-app data-room>
				<RoomSession key={roomId} room={room} roomId={roomId} startWithJira={fromJira} onLeave={handleLeave} />
			</div>
		);
	}

	return (
		<div className={style.app} data-app>
			<AppHeader />
			<main className={`container ${style.main}`}>
				{status === "disconnected" && roomId ? (
					<div className={style.message}>
						<h1>The connection dropped</h1>
						<p>We tried for a few minutes and could not get back in. The room may still be open.</p>
						<div className={style.actions}>
							<Button variant="subtle" size="lg" onClick={handleLeave}>
								Leave
							</Button>
							<Button size="lg" onClick={() => join(roomId, storage.getDisplayName())}>
								Rejoin
							</Button>
						</div>
					</div>
				) : status === "closed" ? (
					<div className={style.message}>
						<h1>This room has closed</h1>
						<p>Rooms close 8 hours after they are created.</p>
						<div className={style.actions}>
							<Button size="lg" onClick={handleLeave}>
								Create a new room
							</Button>
						</div>
					</div>
				) : status === "joining" || !entry ? (
					<div className={style.message} role="status">
						<Spinner label={room.reconnecting ? "Still trying to connect" : status === "joining" ? "Joining the room" : undefined} />
						{room.reconnecting && (
							<Button variant="subtle" onClick={handleLeave}>
								Cancel
							</Button>
						)}
					</div>
				) : problem ? (
					<div className={style.message}>
						<h1>Could not join</h1>
						<p>{problem}</p>
						<div className={style.actions}>
							<Button size="lg" onClick={handleLeave}>
								Create a new room
							</Button>
						</div>
					</div>
				) : (
					<SetupPanel
						key={entry.invitedTo}
						invitedTo={entry.invitedTo}
						defaultName={entry.name}
						lastRoom={entry.lastRoom}
						onCreate={handleCreate}
						onJoin={checkAndEnter}
					/>
				)}
			</main>
		</div>
	);
}
