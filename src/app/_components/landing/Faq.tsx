import Reveal from "../shared/Reveal";
import section from "./Section.module.css";
import style from "./Faq.module.css";

const FAQS = [
	{
		q: "Is it really free?",
		a: "Yes. There is no paid plan and no paywall, and the code is open source under the MIT License.",
	},
	{
		q: "Does my team need accounts?",
		a: "No. Open the room link, type a display name and you are in. You only sign in to Jira if you want to import tickets from it.",
	},
	{
		q: "Can anyone see my vote before the reveal?",
		a: "No. The room shows that you have voted, but not what you picked, until the room owner reveals the estimates.",
	},
	{
		q: "Can we use our own scale?",
		a: "Yes. Start from Fibonacci or t-shirt sizes, or type any comma-separated list of values when you create the room.",
	},
	{
		q: "How does the Jira import work?",
		a: "Link your Jira account from inside the room, then fetch tickets with any JQL query. Each one has a button that puts it to the vote.",
	},
	{
		q: "What happens to our data?",
		a: "It is temporary. Room data, display names and Jira tokens are deleted automatically, 8 hours after they are created.",
	},
];

export default function Faq() {
	return (
		<section id="faq" className={section.page}>
			<div className={`container ${section.section} ${style.inner}`}>
				<Reveal variant="blur">
					<h2 className={`${section.heading} ${style.heading}`}>Questions? Answers.</h2>
				</Reveal>
				<div className={style.list}>
					{FAQS.map((faq, index) => (
						<Reveal key={faq.q} delay={index * 60}>
							<details className={style.item}>
								<summary>
									{faq.q}
									<span className={style.plus} aria-hidden="true" />
								</summary>
								<p className={style.answer}>{faq.a}</p>
							</details>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}
