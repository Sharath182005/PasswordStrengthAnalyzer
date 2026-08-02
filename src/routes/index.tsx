import { createFileRoute, Link } from "@tanstack/react-router";
import { Fingerprint, Gauge, KeyRound, Lock, Repeat2, ShieldCheck, Sparkles } from "lucide-react";
import heroImage from "@/assets/cyber-hero.jpg";
import { GlassCard } from "@/components/GlassCard";
import { DashboardStats } from "@/components/DashboardStats";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Password Strength Analyzer — Test & Harden Your Passwords" },
      {
        name: "description",
        content:
          "Score password strength, measure entropy, estimate crack time and prevent password reuse. Runs entirely in your browser.",
      },
      { property: "og:title", content: "Password Strength Analyzer" },
      {
        property: "og:description",
        content:
          "Score password strength, measure entropy, estimate crack time and prevent password reuse.",
      },
    ],
  }),
  component: Home,
});

const features = [
  {
    icon: Gauge,
    title: "Strength Scoring",
    body: "A 0–100 score built from length, character diversity, pattern penalties and dictionary checks.",
  },
  {
    icon: Fingerprint,
    title: "Entropy & Crack Time",
    body: "Shannon-style entropy in bits with a realistic offline brute-force time estimate.",
  },
  {
    icon: Repeat2,
    title: "Reuse Detection",
    body: "SHA-256 hashes are compared locally so repeated passwords are flagged instantly.",
  },
  {
    icon: KeyRound,
    title: "Secure Generator",
    body: "Cryptographically random 20-character passwords using the Web Crypto API.",
  },
  {
    icon: Lock,
    title: "Zero Transmission",
    body: "Nothing is uploaded. Plaintext never leaves the tab, only hashes are stored.",
  },
  {
    icon: ShieldCheck,
    title: "Actionable Guidance",
    body: "Targeted suggestions explain exactly what to change to move up a strength tier.",
  },
];

function Home() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <img
            src={heroImage}
            alt="Cybersecurity illustration with a glowing padlock, shield and encrypted circuitry"
            width={1536}
            height={1024}
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/85 to-background" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="fade-up inline-flex items-center gap-2 rounded-full border border-border bg-secondary/40 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5" /> Client-side security tooling
            </span>
            <h1 className="fade-up mt-6 text-4xl font-bold leading-[1.05] sm:text-6xl">
              Password <span className="gradient-text">Strength Analyzer</span>
            </h1>
            <p className="fade-up mx-auto mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg">
              Analyze password strength, detect weak passwords, prevent password reuse, and improve
              cybersecurity.
            </p>
            <div className="fade-up mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/analyzer"
                className="w-full rounded-full px-7 py-3.5 text-center text-sm btn-primary sm:w-auto"
              >
                Analyze Password
              </Link>
              <a
                href="#features"
                className="w-full rounded-full px-7 py-3.5 text-center text-sm btn-ghost sm:w-auto"
              >
                Learn More
              </a>
            </div>
          </div>

          <div className="mt-16">
            <DashboardStats />
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold sm:text-4xl">Features</h2>
          <p className="mt-3 text-muted-foreground">
            Everything you need to audit a credential before it becomes an incident.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <GlassCard key={title} hover>
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <GlassCard strong className="text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to test a password?</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
            Get a score, entropy reading and crack-time estimate in under a second.
          </p>
          <Link
            to="/analyzer"
            className="mt-7 inline-flex rounded-full px-7 py-3.5 text-sm btn-primary"
          >
            Open Analyzer
          </Link>
        </GlassCard>
      </section>
    </div>
  );
}
