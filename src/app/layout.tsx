import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ReactNode } from "react";
import { site } from "@/lib/config";
import Analytics from "./_components/shared/Analytics";
import ConsentBanner from "./_components/shared/ConsentBanner";
import Providers from "./providers";
import "./globals.css";

const inter = Inter({
	subsets: ["latin"],
	variable: "--font-inter",
	display: "swap",
	// The optical size axis switches large text to Inter Display.
	axes: ["opsz"],
});

export const metadata: Metadata = {
	metadataBase: new URL(site.url),
	title: {
		default: site.title,
		template: "%s | PokerPoint",
	},
	description: site.description,
	icons: {
		icon: [
			{ url: "/favicon.ico", sizes: "48x48" },
			{ url: "/icon.svg", type: "image/svg+xml" },
		],
		apple: "/apple-touch-icon.png",
	},
	openGraph: {
		type: "website",
		siteName: site.name,
		title: site.title,
		description: site.description,
	},
	twitter: {
		card: "summary_large_image",
		title: site.title,
		description: site.description,
	},
};

export const viewport: Viewport = { themeColor: "#f5f5f7" };

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="en" className={inter.variable} suppressHydrationWarning>
			<head>
				{/* Marks the page as scripted before first paint, so scenes that need scripting only start then. */}
				<script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
			</head>
			<body>
				<Providers>{children}</Providers>
				<ConsentBanner />
				<Analytics />
			</body>
		</html>
	);
}
