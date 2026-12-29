"use client";

import { useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";
import { ConsentChoice, readConsent, updateGtagConsent, writeConsent } from "@/lib/consent";
import { useHydrated } from "@/hooks/useHydrated";
import style from "./ConsentBanner.module.css";

export default function ConsentBanner() {
	const hydrated = useHydrated();
	const [answered, setAnswered] = useState(false);

	function choose(choice: ConsentChoice) {
		writeConsent(choice);
		updateGtagConsent(choice);
		setAnswered(true);
	}

	if (!hydrated || answered || readConsent() !== null) {
		return null;
	}

	return (
		<div className={`sheet ${style.banner}`} role="dialog" aria-label="Cookie consent" aria-live="polite">
			<div className={style.body}>
				<Cookie size={20} className={style.icon} aria-hidden />
				<p className={style.text}>
					We use Google Analytics to understand how PokerPoint is used. Analytics cookies are only
					set with your consent. See our <Link href="/privacy/">Privacy Policy</Link>.
				</p>
			</div>
			<div className={style.actions}>
				<button type="button" className={style.reject} onClick={() => choose("denied")}>
					Reject
				</button>
				<button type="button" className={style.accept} onClick={() => choose("granted")}>
					Accept
				</button>
			</div>
		</div>
	);
}
