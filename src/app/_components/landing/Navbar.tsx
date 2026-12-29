import Link from "next/link";
import Logo from "../shared/Logo";
import Button from "../shared/Button";
import ThemeToggle from "../shared/ThemeToggle";
import style from "./Navbar.module.css";

const links = [
	{ label: "How it works", href: "/#how" },
	{ label: "Features", href: "/#features" },
	{ label: "FAQ", href: "/#faq" },
];

export default function Navbar() {
	return (
		<header className={`glassBar siteHeader ${style.header}`}>
			<nav className={`container ${style.nav}`} aria-label="Main">
				<Logo />
				<div className={style.actions}>
					{links.map((link) => (
						<Link key={link.href} href={link.href} className={style.link}>
							{link.label}
						</Link>
					))}
					<ThemeToggle />
					<Button href="/app/" className={style.cta}>
						Launch app
					</Button>
				</div>
			</nav>
		</header>
	);
}
