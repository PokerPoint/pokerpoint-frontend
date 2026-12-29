import { config } from "./config";
import { generateUUID, storage } from "./storage";

/**
 * Sends the browser to Jira to approve access. A random value goes along and is remembered here, so that
 * only the browser that asked can finish. Without it, someone could be sent a link that hands their Jira
 * to a stranger's room.
 */
export function startJiraSignIn(roomId: string): void {
	const state = generateUUID();
	storage.setJiraSignIn({ state, roomId });
	const params = new URLSearchParams({
		audience: "api.atlassian.com",
		client_id: config.jira.clientId,
		scope: config.jira.scope,
		redirect_uri: config.jira.redirectUri,
		state,
		response_type: "code",
		prompt: "consent",
	});
	window.location.assign(`https://auth.atlassian.com/authorize?${params.toString()}`);
}

export interface JiraReturn {
	roomId: string;
	/** Sends Jira's one-time code to the server. */
	finish: () => Promise<void>;
}

/** Reads what Jira sent back, or null if this visit is not a return from a sign-in started here. */
export function readJiraReturn(hash: string): JiraReturn | null {
	const params = new URLSearchParams(hash.slice(1));
	const state = params.get("jira-state");
	if (!state) return null;

	const started = storage.takeJiraSignIn();
	if (started?.state !== state) return null;

	const code = params.get("jira-code");
	return {
		roomId: started.roomId,
		finish: async () => {
			if (!code) throw new Error("Jira access was not approved.");
			const response = await fetch(config.jira.linkUrl, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ code, roomId: started.roomId, userId: storage.getUserUUID() }),
			}).catch(() => null);
			if (!response?.ok) throw new Error("Could not finish signing in to Jira. Please try again.");
			storage.setJiraLinked(started.roomId);
		},
	};
}
