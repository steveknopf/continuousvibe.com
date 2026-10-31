import { FAQ } from "@/config/faq";
import { jsonLd } from "@/lib/seo";

/** Frequently asked questions, with the FAQPage label search engines read. */
export function Faq() {
  const schema = {
    "@type": "FAQPage",
    mainEntity: FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-3xl scroll-mt-24 pt-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([schema]) }} />
      <h2 id="faq-title" className="mb-6 text-3xl">Questions</h2>
      <div className="divide-y divide-line border-y border-line">
        {FAQ.map(({ q, a }) => (
          <details key={q} className="group py-4">
            <summary className="cursor-pointer list-none text-lg marker:hidden group-open:text-vibe-bright">
              <span className="mr-3 inline-block transition-transform group-open:rotate-45">+</span>
              {q}
            </summary>
            <p className="mt-3 pl-7 leading-relaxed text-mute">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
