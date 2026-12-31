import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Шрифт заголовка: Unbounded, а если в тексте есть қ, ғ или ҳ, которых в нём нет, весь заголовок Onest 700.
 * Для текста из данных и переводов; для страниц на узбекской кириллице то же делает lang="uz-Cyrl".
 */
export function titleFont(text: unknown) {
  return typeof text === "string" && /[қғҳ]/i.test(text) ? "font-sans font-bold" : "type-display";
}

export function initials(name: string) {
  return name
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat("ru-RU").format(n);
}

export function formatMoney(n: number, currency = "UZS") {
  return `${new Intl.NumberFormat("ru-RU").format(n)} ${currency === "UZS" ? "сум" : currency}`;
}

export function slugify(s: string) {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z", и: "i", й: "y",
    к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f",
    х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ы: "y", э: "e", ю: "yu", я: "ya", ў: "o", қ: "q", ғ: "g", ҳ: "h",
  };
  return s
    .toLowerCase()
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}
