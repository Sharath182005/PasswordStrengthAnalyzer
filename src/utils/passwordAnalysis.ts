export type CheckKey =
  | "length"
  | "uppercase"
  | "lowercase"
  | "number"
  | "special"
  | "noSpaces"
  | "notCommon"
  | "notReused";

export interface Check {
  key: CheckKey;
  label: string;
  passed: boolean;
}

export type StrengthLabel = "Very Weak" | "Weak" | "Medium" | "Strong" | "Very Strong";

export interface AnalysisResult {
  score: number;
  label: StrengthLabel;
  entropy: number;
  crackTime: string;
  checks: Check[];
  suggestions: string[];
}

const COMMON_PASSWORDS = new Set([
  "123456", "password", "123456789", "12345678", "12345", "qwerty", "abc123",
  "111111", "123123", "admin", "letmein", "welcome", "monkey", "dragon",
  "iloveyou", "sunshine", "princess", "football", "password1", "qwerty123",
  "1q2w3e4r", "000000", "passw0rd", "master", "hello", "freedom", "whatever",
]);

const DICTIONARY_WORDS = [
  "password", "welcome", "admin", "dragon", "monkey", "login", "secret",
  "shadow", "master", "hello", "summer", "winter", "football", "baseball",
  "sunshine", "princess", "qwerty", "letmein", "iloveyou", "trustno",
];

export function charsetSize(pw: string): number {
  let size = 0;
  if (/[a-z]/.test(pw)) size += 26;
  if (/[A-Z]/.test(pw)) size += 26;
  if (/[0-9]/.test(pw)) size += 10;
  if (/[^A-Za-z0-9]/.test(pw)) size += 33;
  return size || 1;
}

export function calcEntropy(pw: string): number {
  if (!pw) return 0;
  return Math.round(pw.length * Math.log2(charsetSize(pw)) * 10) / 10;
}

export function crackTimeFromEntropy(entropy: number): string {
  // 10 billion guesses per second (offline fast attack)
  const guessesPerSecond = 1e10;
  const seconds = Math.pow(2, entropy) / 2 / guessesPerSecond;
  if (seconds < 1) return "Instantly";
  let value = seconds;
  const names = ["second", "minute", "hour", "day", "year", "century"];
  const divisors = [60, 60, 24, 365, 100];
  let i = 0;
  while (i < divisors.length && value >= (divisors[i] as number)) {
    value /= divisors[i] as number;
    i++;
  }
  const name = names[i] ?? "century";
  if (value > 1e6) return `${value.toExponential(2)} ${name}s`;
  const rounded = value < 10 ? Math.round(value * 10) / 10 : Math.round(value);
  return `${rounded.toLocaleString()} ${name}${rounded === 1 ? "" : "s"}`;
}


export function labelFromScore(score: number): StrengthLabel {
  if (score < 20) return "Very Weak";
  if (score < 40) return "Weak";
  if (score < 65) return "Medium";
  if (score < 85) return "Strong";
  return "Very Strong";
}

function hasRepeats(pw: string): boolean {
  return /(.)\1{2,}/.test(pw);
}

function hasDictionaryWord(pw: string): boolean {
  const lower = pw.toLowerCase();
  return DICTIONARY_WORDS.some((w) => lower.includes(w));
}

export function analyzePassword(pw: string, reused = false): AnalysisResult {
  const checks: Check[] = [
    { key: "length", label: "Minimum 12 characters", passed: pw.length >= 12 },
    { key: "uppercase", label: "Uppercase present", passed: /[A-Z]/.test(pw) },
    { key: "lowercase", label: "Lowercase present", passed: /[a-z]/.test(pw) },
    { key: "number", label: "Number present", passed: /[0-9]/.test(pw) },
    { key: "special", label: "Special character present", passed: /[^A-Za-z0-9]/.test(pw) },
    { key: "noSpaces", label: "No spaces", passed: pw.length > 0 && !/\s/.test(pw) },
    { key: "notCommon", label: "Not a common password", passed: pw.length > 0 && !COMMON_PASSWORDS.has(pw.toLowerCase()) },
    { key: "notReused", label: "Password not reused", passed: !reused },
  ];

  const entropy = calcEntropy(pw);
  const passedCount = checks.filter((c) => c.passed).length;

  let score = Math.round((passedCount / checks.length) * 55 + Math.min(entropy / 100, 1) * 45);
  if (hasRepeats(pw)) score -= 8;
  if (hasDictionaryWord(pw)) score -= 12;
  if (pw.length < 8) score = Math.min(score, 25);
  score = Math.max(0, Math.min(100, score));

  const suggestions: string[] = [];
  if (pw.length < 16) suggestions.push("Increase password length to 16+ characters.");
  if (!/[^A-Za-z0-9]/.test(pw)) suggestions.push("Use more special symbols such as !@#$%^&*.");
  if (hasRepeats(pw)) suggestions.push("Avoid repeated characters like 'aaa' or '111'.");
  if (hasDictionaryWord(pw)) suggestions.push("Avoid dictionary words and predictable patterns.");
  if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) suggestions.push("Mix uppercase and lowercase letters.");
  if (!/[0-9]/.test(pw)) suggestions.push("Add numbers in unpredictable positions.");
  if (/\s/.test(pw)) suggestions.push("Remove spaces — many systems strip or reject them.");
  if (reused) suggestions.push("This password was already used. Never reuse credentials across services.");
  if (suggestions.length === 0) suggestions.push("Excellent password. Store it in a password manager and enable MFA.");

  return { score, label: labelFromScore(score), entropy, crackTime: crackTimeFromEntropy(entropy), checks, suggestions };
}

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnopqrstuvwxyz";
const DIGITS = "23456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.?/";

export function generateStrongPassword(length = 20): string {
  const all = UPPER + LOWER + DIGITS + SYMBOLS;
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  const at = (i: number) => bytes[i] ?? 0;
  const pick = (set: string, n: number) => set.charAt(n % set.length);
  const chars: string[] = [
    pick(UPPER, at(0)),
    pick(LOWER, at(1)),
    pick(DIGITS, at(2)),
    pick(SYMBOLS, at(3)),
  ];
  for (let i = 4; i < length; i++) chars.push(pick(all, at(i)));
  // Fisher-Yates shuffle with fresh randomness
  const shuffle = new Uint32Array(chars.length);
  crypto.getRandomValues(shuffle);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = (shuffle[i] ?? 0) % (i + 1);
    const a = chars[i] as string;
    const b = chars[j] as string;
    chars[i] = b;
    chars[j] = a;
  }
  return chars.join("");

}
