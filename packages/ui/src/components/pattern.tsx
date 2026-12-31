import { defineComponent, type StyleValue } from "vue";
import { arts, shapes } from "../lib/pattern-shapes";
import { cn } from "../lib/utils";
import { type Cls } from "../lib/vue";

/* Узоры Inno. Тон задаёт цвета рисунка: quiet на карточке и фоне (меняется с темой),
   orange на оранжевой обложке, dark на чёрном, peach на персиковом. */
export type PatternTone = "quiet" | "orange" | "dark" | "peach";

const tones: Record<PatternTone, Record<string, string>> = {
  quiet: { "--pt-line": "var(--pattern-line)", "--pt-soft": "var(--pattern-soft)", "--pt-main": "var(--brand)", "--pt-ink": "var(--foreground)" },
  orange: { "--pt-line": "#ff9650", "--pt-soft": "#ffb27d", "--pt-main": "#ffffff", "--pt-ink": "#1c0b00" },
  dark: { "--pt-line": "#3b3b44", "--pt-soft": "#8a4418", "--pt-main": "#fe6703", "--pt-ink": "#f5f5f7" },
  peach: { "--pt-line": "#ffc49b", "--pt-soft": "#ffffff", "--pt-main": "#fe6703", "--pt-ink": "#17171a" },
};

type ShapeName = keyof typeof shapes;
/** Рисунок из набора. fit: как он ложится в место, значение preserveAspectRatio. */
function shape(name: string, base: string, fit: string, pick: (props: any) => { name: ShapeName; tone?: PatternTone; fit?: string; class?: string } = () => ({ name: name.toLowerCase() as ShapeName })) {
  return (props: { tone?: PatternTone; fit?: string; class?: Cls }) => {
    const own = pick(props);
    const s = shapes[own.name];
    return (
      <svg
        aria-hidden="true"
        viewBox={s.view}
        preserveAspectRatio={props.fit ?? own.fit ?? fit}
        fill="none"
        class={cn("pointer-events-none block", base, own.class, props.class)}
        style={tones[props.tone ?? own.tone ?? "quiet"] as StyleValue}
        innerHTML={s.body}
      />
    );
  };
}

const street = shape("street", cn("h-[200px] w-full"), "xMidYMax slice");
/** Улица во всю ширину: низ первого экрана, приветствие, подвал. */
export const Street = defineComponent((props: { tone?: PatternTone; fit?: string; class?: Cls }) => () => street(props));

const town = shape("town", cn("w-[184px]"), "xMaxYMax meet", (p) => ({ name: "town", fit: p.mirror ? "xMinYMax meet" : undefined, class: p.mirror ? cn("-scale-x-100") : undefined }));
/** Городок: угол обложки. mirror для левого угла. */
export const Town = defineComponent((props: { tone?: PatternTone; fit?: string; mirror?: boolean; class?: Cls }) => () => town(props));

const tiles = shape("tiles", cn("size-full"), "xMidYMid slice");
/** Плитка: обложки статей, экран входа. */
export const Tiles = defineComponent((props: { tone?: PatternTone; fit?: string; class?: Cls }) => () => tiles(props));

const route = shape("route", cn("size-full"), "xMidYMid slice");
/** Маршрут: связь двух мест, например сайта и домена. */
export const RouteLine = defineComponent((props: { tone?: PatternTone; fit?: string; class?: Cls }) => () => route(props));

const rows = [30, 90, 150, 210, 270, 330, 390, 450];
let grid = "";
rows.forEach((y, r) => {
  for (let x = r % 2 ? -180 : -120; x < 1500; x += 120) grid += `M${x} ${y}a60 60 0 0 1 120 0M${x + 24} ${y}a36 36 0 0 1 72 0`;
});
const bright = [[24, 30], [1344, 30], [564, 90], [984, 150], [204, 210], [624, 270], [1164, 330], [264, 390], [804, 450]];
const dots = [[420, 23], [720, 83], [900, 143], [1200, 203], [1380, 263], [120, 323], [600, 443]];

/** Волна арок: тихий фон под карточками и контактами. */
export const Waves = defineComponent((props: { tone?: PatternTone; class?: Cls }) => () => (
  <svg aria-hidden="true" viewBox="0 0 1440 360" preserveAspectRatio="xMidYMid slice" fill="none" class={cn("pointer-events-none block size-full", props.class)} style={tones[props.tone ?? "quiet"] as StyleValue}>
    <path d={grid} stroke="var(--pt-line)" stroke-width="2" />
    <path d={bright.map(([x, y]) => `M${x} ${y}a36 36 0 0 1 72 0`).join("")} stroke="var(--pt-main)" stroke-width="10" />
    {dots.map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r="7" fill="var(--pt-ink)" />
    ))}
  </svg>
));

/** Сцена продукта для входа, статей и баннеров. */
export type ProductSceneKind = "id" | "crm" | "legal" | "support" | "net" | "site";
const sceneTone: Record<ProductSceneKind, PatternTone> = { id: "orange", crm: "peach", legal: "quiet", support: "quiet", net: "dark", site: "orange" };
const scene = shape("scene", cn("w-full"), "xMidYMid meet", (p) => ({ name: p.product, tone: sceneTone[p.product as ProductSceneKind] }));
export const ProductScene = defineComponent((props: { product: ProductSceneKind; tone?: PatternTone; fit?: string; class?: Cls }) => () => scene(props));

/* Рисунки пустых экранов и состояний. lock собран из тех же фигур. */
export type ArtKind = keyof typeof arts | "lock";
const lock =
  '<path d="M10 170L350 170" stroke="var(--pt-line)" stroke-width="2" stroke-linecap="round"/><path d="M124 170V96a56 56 0 0 1 112 0V170" stroke="var(--pt-main)" stroke-width="18"/><circle cx="180" cy="128" r="16" stroke="var(--pt-ink)" stroke-width="12"/><circle cx="282" cy="156" r="8" fill="var(--pt-main)"/>';
export const Art = defineComponent((props: { kind?: ArtKind; width?: number; class?: Cls }) => () => {
  const kind = props.kind ?? "empty";
  return <svg aria-hidden="true" width={props.width ?? 300} viewBox="0 0 360 180" fill="none" class={cn("block max-w-full", props.class)} style={tones.quiet as StyleValue} innerHTML={kind === "lock" ? lock : arts[kind]} />;
});
