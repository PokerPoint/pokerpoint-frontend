"use client";

import { ReactNode, useEffect, useRef } from "react";
import { X } from "lucide-react";
import style from "./Modal.module.css";

interface Props {
	onClose: () => void;
	title: string;
	children: ReactNode;
}

/** Render it to open it. The native dialog handles focus, Escape and the backdrop. */
export default function Modal({ onClose, title, children }: Props) {
	const ref = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = ref.current;
		dialog?.showModal();
		return () => dialog?.close();
	}, []);

	return (
		<dialog
			ref={ref}
			className={style.dialog}
			aria-label={title}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget) onClose();
			}}
		>
			<div className={style.panel}>
				<div className={style.head}>
					<h2 className={style.title}>{title}</h2>
					<button type="button" className={style.close} aria-label="Close" onClick={onClose}>
						<X size={18} />
					</button>
				</div>
				{children}
			</div>
		</dialog>
	);
}
