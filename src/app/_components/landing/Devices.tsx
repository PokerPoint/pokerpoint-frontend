import { ReactNode } from "react";
import style from "./Devices.module.css";

/** A drawn laptop. Children are laid out at 1150px wide and scaled to fit the screen. */
export function Laptop({ children }: { children: ReactNode }) {
	return (
		<div className={style.laptop}>
			<div className={style.lid}>
				<span className={style.camera} />
				<div className={style.laptopScreen}>
					<div className={style.canvas}>{children}</div>
				</div>
			</div>
			<div className={style.base}>
				<span className={style.lip} />
			</div>
		</div>
	);
}

/** A drawn phone with a 300px wide screen. */
export function Phone({ children }: { children: ReactNode }) {
	return (
		<div className={style.phone}>
			<span className={style.sideButton} />
			<div className={style.phoneScreen}>
				<span className={style.island} aria-hidden="true" />
				<span className={style.clock} aria-hidden="true">
					9:41
				</span>
				{children}
				<span className={style.home} aria-hidden="true" />
			</div>
		</div>
	);
}
