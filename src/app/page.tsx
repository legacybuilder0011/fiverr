import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-16">
      <div className="space-y-6">
        <span className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-700">
          New gig visibility boost
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Rank a brand-new Fiverr gig —{" "}
          <span className="text-brand-600">with zero reviews</span>.
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-neutral-700">
          Enter a keyword. We scrape the top 3 pages of Fiverr, analyze every
          Level 1/2, Top Rated, and high-review new-seller gig, and generate
          a title, 5 tags, a 900–1,200 char description, 5–10 FAQs, a
          high-CTR thumbnail concept, and a profile bio — all tuned to
          Fiverr&apos;s ranking algorithm.
        </p>
        <div className="flex items-center gap-4">
          <Link href="/signup" className="btn-primary">
            Get started — free
          </Link>
          <Link href="/login" className="btn-secondary">
            Sign in
          </Link>
        </div>
      </div>

      <div className="mt-16 grid gap-6 sm:grid-cols-3">
        <FeatureCard
          title="Grounded in real data"
          body="Every suggestion is built from n-gram, tag, and power-word patterns across the quality competitors actually ranking on page 1–3."
        />
        <FeatureCard
          title="Rulebook-enforced"
          body="Claude follows a strict Fiverr ranking rulebook: character limits, boss words, keyword placement, and FAQ SEO."
        />
        <FeatureCard
          title="Save & reuse"
          body="Your Apify key, search history, and generated gigs live in your account so you can iterate and copy anytime."
        />
      </div>
    </main>
  );
}

function FeatureCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-neutral-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-neutral-600">{body}</p>
    </div>
  );
}
