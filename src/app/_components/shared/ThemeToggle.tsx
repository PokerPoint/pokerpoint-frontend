"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useHydrated } from "@/hooks/useHydrated";
import style from "./ThemeToggle.module.css";

export default function ThemeToggle() {
	const { resolvedTheme, setTheme } = useTheme();
	const mounted = useHydrated();

	const isDark = resolvedTheme === "dark";

	return (
		<button
			type="button"
			className={style.toggle}
			aria-label="Toggle colour theme"
			onClick={() => setTheme(isDark ? "light" : "dark")}
		>
			{mounted ? isDark ? <Sun size={18} /> : <Moon size={18} /> : <span className={style.placeholder} />}
		</button>
	);
}
