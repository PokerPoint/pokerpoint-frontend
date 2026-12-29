import { Check, Share } from "lucide-react";
import Button from "../shared/Button";
import Logo from "../shared/Logo";
import ThemeToggle from "../shared/ThemeToggle";
import style from "./AppHeader.module.css";

interface Props {
	room?: {
		name: string;
		copied: boolean;
		/** Nobody else has joined yet, so inviting people comes first. */
		alone: boolean;
		onInvite: () => void;
		onLeave: () => void;
	};
}

export default function AppHeader({ room }: Props) {
	return (
		<header className={`glassBar ${style.header}`}>
			<div className={style.inner}>
				<Logo className={room && style.logo} />
				{room && (
					<span className={style.room} title={room.name}>
						{room.name}
					</span>
				)}
				<div className={style.actions}>
					<ThemeToggle />
					{room && (
						<>
							<Button variant="link" onClick={room.onLeave}>
								Leave
							</Button>
							<Button variant={room.alone ? "primary" : "subtle"} onClick={room.onInvite}>
								{room.copied ? <Check size={15} aria-hidden="true" /> : <Share size={15} aria-hidden="true" />}
								{room.copied ? "Copied" : "Invite"}
							</Button>
						</>
					)}
				</div>
			</div>
		</header>
	);
}
