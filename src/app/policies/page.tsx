import type { Metadata } from "next";
import Link from "next/link";
import { shipping, site } from "@/config/offers";
import { formatMoney } from "@/lib/catalog";
import { FOLLOW_UP_DAYS } from "@/lib/follow-up-email";

// Shipping, returns, privacy and terms of sale on one page, each with its own #anchor. Shipping amounts come
// from config/offers.ts so the page always matches checkout.

const UPDATED = "November 3, 2026";

export const metadata: Metadata = {
  title: "Shipping, Returns & Privacy Policies",
  description: `Shipping, returns, privacy and terms of sale for ${site.name}: US shipping, a 30-day money-back guarantee on prints, and how your information is used.`,
  alternates: { canonical: "/policies" },
};

const SECTIONS = [
  { id: "shipping", title: "Shipping" },
  { id: "returns", title: "Returns & refunds" },
  { id: "privacy", title: "Privacy" },
  { id: "terms", title: "Terms of sale" },
];

const Mail = () => (
  <a href={`mailto:${site.email}`} className="underline">
    {site.email}
  </a>
);

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-24 space-y-4 border-t border-line pt-10"
    >
      <h2 id={`${id}-title`} className="text-3xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

const H3 = ({ children }: { children: React.ReactNode }) => (
  <h3 className="pt-2 font-display text-xl text-sun">{children}</h3>
);

export default function PoliciesPage() {
  return (
    <div className="px-4 py-14 sm:px-8">
      <div className="mx-auto max-w-3xl space-y-10 bg-forest px-6 py-10 leading-relaxed sm:px-12">
        <header className="space-y-4">
          <h1 className="text-4xl text-vibe sm:text-5xl">Policies</h1>
          <p className="text-mute">
            {site.name} is {site.artist}&apos;s art business, based in Salida,
            Colorado. Questions about any of this? Email <Mail />. Last updated{" "}
            {UPDATED}.
          </p>
          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="underline-offset-4 hover:text-vibe-bright hover:underline"
              >
                {s.title}
              </a>
            ))}
          </nav>
        </header>

        <Section id="shipping" title="Shipping">
          <ul className="list-disc space-y-2 pl-6">
            <li>Orders ship within the United States only.</li>
            <li>
              Prints and stickers ship together for a flat{" "}
              {formatMoney(shipping.printsFlatRate)} per order, however many you
              buy.
            </li>
            <li>
              Original paintings ship by USPS Ground Advantage, priced by canvas
              size. The price shows on each painting&apos;s page and at
              checkout. The largest paintings may ship by another carrier.
            </li>
            <li>
              Orders of {formatMoney(shipping.freeOver)} or more ship free.
            </li>
            <li>
              Please allow up to 14 business days for your order to arrive.
            </li>
          </ul>
          <p>
            If your order hasn&apos;t arrived or arrives damaged, email <Mail />{" "}
            with your order details (and a photo if it&apos;s damaged) and
            I&apos;ll look into it and sort it out with you.
          </p>
        </Section>

        <Section id="returns" title="Returns & refunds">
          <H3>Prints: 30-day money-back guarantee</H3>
          <p>
            If you&apos;re not 100% happy with a print for any reason, email{" "}
            <Mail /> within 30 days of your order and I&apos;ll refund it to
            your original payment method within 24 hours. There&apos;s nothing
            to send back: keep the print.
          </p>
          <H3>Original paintings and stickers: final sale</H3>
          <p>
            Originals are one of a kind and stickers are small, so neither can
            be returned or refunded, except when an order arrives damaged or
            never arrives (see Shipping above).
          </p>
          <H3>Cancelling an order</H3>
          <p>
            Email <Mail /> as soon as possible. If your order hasn&apos;t
            shipped yet, I&apos;ll cancel it and refund you in full.
          </p>
          <p>
            Refunds go back to the card you paid with. Your bank may take a few
            business days to show it.
          </p>
        </Section>

        <Section id="privacy" title="Privacy">
          <p>
            I only collect what&apos;s needed to fill your order and answer your
            messages, and I never sell it.
          </p>
          <H3>What I collect</H3>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>When you order:</strong> your name, email, shipping
              address and what you bought. Payment is handled by Stripe; your
              card number goes straight to Stripe and never reaches this
              website.
            </li>
            <li>
              <strong>When you use the contact form:</strong> your name, email,
              phone number if you give it, and your message.
            </li>
            <li>
              <strong>When you browse:</strong> anonymous visit counts (pages
              viewed, the site that sent you, country and device type) through
              Vercel Analytics, which uses no cookies and doesn&apos;t identify
              you. Your cart is saved in your own browser, not on a server.
            </li>
          </ul>
          <H3>How it&apos;s used</H3>
          <ul className="list-disc space-y-2 pl-6">
            <li>To ship your order and email your receipt.</li>
            <li>
              To send one check-in email {FOLLOW_UP_DAYS} days after you order,
              asking whether it arrived and if you&apos;d leave a review.
            </li>
            <li>To reply to your messages.</li>
          </ul>
          <p>
            There&apos;s no mailing list. You won&apos;t get marketing emails
            unless you ask for them.
          </p>
          <H3>Who it&apos;s shared with</H3>
          <p>
            Only the services that run the shop: Stripe (payments and sales
            tax), Resend (sending order emails), Zoho Mail (my inbox), Vercel
            (hosting and visit counts) and the carrier that delivers your order.
            Each one handles your information only to provide its service.
            Stripe may use cookies at checkout to prevent fraud.
          </p>
          <H3>Your choices</H3>
          <p>
            Email <Mail /> to see, correct or delete the information I have
            about you. Order records are kept as long as tax and accounting
            rules require.
          </p>
        </Section>

        <Section id="terms" title="Terms of sale">
          <ul className="list-disc space-y-2 pl-6">
            <li>
              Prices are in US dollars. Sales tax is added at checkout where it
              applies, and you&apos;ll see the full total before your card is
              charged.
            </li>
            <li>
              Each original is one of a kind. If two people buy the same
              original at the same moment, the second order is stopped before
              any charge, or refunded in full.
            </li>
            <li>
              Prints are reproductions of the original paintings. Daylight
              prints show the painting in everyday light; Blacklight prints show
              how it looks under blacklight. Prints don&apos;t glow. Colors can
              look slightly different on your screen.
            </li>
            <li>
              {site.artist} keeps the copyright to every painting. Buying a
              painting or print doesn&apos;t include the right to reproduce it
              or use it commercially.
            </li>
            <li>
              For commissions, murals and live painting, the details and price
              are agreed separately. Get in touch on the{" "}
              <Link href="/contact" className="underline">
                contact page
              </Link>
              .
            </li>
            <li>
              These terms are governed by the laws of the State of Colorado.
            </li>
          </ul>
        </Section>
      </div>
    </div>
  );
}
