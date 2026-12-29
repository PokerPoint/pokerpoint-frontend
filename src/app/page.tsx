import Navbar from "./_components/landing/Navbar";
import Hero from "./_components/landing/Hero";
import HiddenVotes from "./_components/landing/HiddenVotes";
import Tiles from "./_components/landing/Tiles";
import Facts from "./_components/landing/Facts";
import Faq from "./_components/landing/Faq";
import Footer from "./_components/landing/Footer";

export default function HomePage() {
	return (
		<>
			<Navbar />
			<main>
				<Hero />
				<HiddenVotes />
				<Tiles />
				<Facts />
				<Faq />
			</main>
			<Footer />
		</>
	);
}
