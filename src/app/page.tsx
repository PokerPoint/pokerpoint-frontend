import Navbar from "./_components/landing/Navbar";
import Hero from "./_components/landing/Hero";
import Demo from "./_components/landing/Demo";
import Features from "./_components/landing/Features";
import HowItWorks from "./_components/landing/HowItWorks";
import Free from "./_components/landing/Free";
import Faq from "./_components/landing/Faq";
import ClosingCta from "./_components/landing/ClosingCta";
import Footer from "./_components/landing/Footer";

export default function HomePage() {
	return (
		<>
			<Navbar />
			<main>
				<Hero />
				<Demo />
				<Features />
				<HowItWorks />
				<Free />
				<Faq />
				<ClosingCta />
			</main>
			<Footer />
		</>
	);
}
