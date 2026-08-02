import { createFileRoute } from "@tanstack/react-router";
import { GlassCard } from "@/components/GlassCard";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Password Security, Hashing, Entropy & Attacks" },
      {
        name: "description",
        content:
          "Learn how password hashing, salting, brute force and dictionary attacks, entropy and reuse prevention protect your accounts.",
      },
      { property: "og:title", content: "About Password Security" },
      {
        property: "og:description",
        content: "Hashing, salting, brute force, dictionary attacks, entropy and reuse prevention.",
      },
    ],
  }),
  component: AboutPage,
});

const topics = [
  {
    title: "Password Security",
    body: "A password is the last line of defence on most accounts. Strength comes from unpredictability, not from clever substitutions like 'p@ssw0rd'. Length matters far more than complexity rules: a 20-character passphrase beats an 8-character mix of symbols by many orders of magnitude.",
  },
  {
    title: "Hashing",
    body: "Systems should never store plaintext passwords. A one-way hash function such as SHA-256, bcrypt, scrypt or Argon2 converts the password into a fixed-length digest that cannot be reversed. This app hashes with SHA-256 purely to compare entries locally — production systems should use a slow, memory-hard function like Argon2id.",
  },
  {
    title: "Salting",
    body: "A salt is a unique random value mixed into each password before hashing. It ensures two identical passwords produce different digests, and it defeats rainbow tables — precomputed dictionaries of hash-to-password mappings. Salts are stored alongside the hash and are not secret.",
  },
  {
    title: "Brute Force Attacks",
    body: "An attacker with a stolen hash database tries every possible combination offline. Modern GPU clusters reach billions of guesses per second against fast hashes. Every extra character multiplies the search space, which is why the crack-time estimate on the analyzer grows so steeply with length.",
  },
  {
    title: "Dictionary Attacks",
    body: "Rather than trying every combination, attackers start with leaked password lists, common words and predictable mutations (capital first letter, digits at the end, '!' appended). If your password appears in a wordlist or follows a common pattern, it falls in seconds regardless of its length.",
  },
  {
    title: "Password Entropy",
    body: "Entropy measures unpredictability in bits: length × log₂(character-set size). Roughly, under 40 bits is weak, 60–80 bits is solid, and 100+ bits is future-proof. Entropy assumes randomness — a long but predictable phrase has far less real entropy than the formula suggests.",
  },
  {
    title: "Reuse Prevention",
    body: "Credential stuffing takes credentials leaked from one breach and replays them everywhere else. Reusing a password means a single breach compromises every account. This analyzer keeps hashes of everything you've checked so it can warn you the moment a password repeats.",
  },
];

function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-4xl">
          About <span className="gradient-text">Password Security</span>
        </h1>
        <p className="mt-3 text-muted-foreground">
          The concepts behind every score, check and estimate this tool produces.
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
        {topics.map((t) => (
          <GlassCard key={t.title} hover>
            <h2 className="text-lg font-semibold">{t.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t.body}</p>
          </GlassCard>
        ))}
      </div>

      <GlassCard strong className="mt-8">
        <h2 className="text-lg font-semibold">Privacy model</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Every calculation happens inside your browser. Plaintext passwords are never sent over the
          network and never written to storage — only SHA-256 digests are saved locally so reuse can
          be detected. Clearing the history removes them permanently.
        </p>
      </GlassCard>
    </div>
  );
}
