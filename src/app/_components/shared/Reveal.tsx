"use client";

import { CSSProperties, ElementType, ReactNode, useEffect, useRef, useState } from "react";

interface Props {
	children: ReactNode;
	as?: ElementType;
	delay?: number;
	className?: string;
	variant?: "rise" | "blur" | "scale";
}

export default function Reveal({ children, as: Tag = "div", delay = 0, className = "", variant = "rise" }: Props) {
	const ref = useRef<HTMLElement | null>(null);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		if (typeof IntersectionObserver === "undefined") {
			setVisible(true);
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) {
					setVisible(true);
					observer.disconnect();
				}
			},
			{ threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	return (
		<Tag
			ref={ref}
			className={`reveal ${visible ? "is-visible" : ""} ${className}`}
			data-variant={variant}
			style={delay ? ({ "--d": `${delay}ms` } as CSSProperties) : undefined}
		>
			{children}
		</Tag>
	);
}
