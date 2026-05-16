import { Space_Grotesk } from "next/font/google";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const categories = [
  { id: "todos", label: "Tudo" },
  { id: "celulares", label: "Celulares" },
  { id: "acessorios", label: "Acessorios" },
  { id: "audio", label: "Audio" },
  { id: "smart", label: "Casa smart" },
  { id: "ofertas", label: "Ofertas" },
];

type Product = {
  id: string;
  name: string;
  category: string;
  price: string;
  priceNote: string;
  tag?: string;
  description: string;
  tone: "lime" | "sun" | "sky" | "grape";
};

const products: Product[] = [
  {
    id: "p-01",
    name: "Nebula One 5G",
    category: "celulares",
    price: "R$ 2.799",
    priceNote: "ou 12x de R$ 233,25",
    tag: "Mais vendido",
    description: "Tela 120Hz, camera tripla e bateria 5.000mAh.",
    tone: "sun",
  },
  {
    id: "p-02",
    name: "Aura Pro Max",
    category: "celulares",
    price: "R$ 4.599",
    priceNote: "ou 12x de R$ 383,25",
    tag: "Premium",
    description: "Chip topo de linha e acabamento em vidro fosco.",
    tone: "grape",
  },
  {
    id: "p-03",
    name: "Pulse Buds",
    category: "audio",
    price: "R$ 499",
    priceNote: "ou 6x de R$ 83,17",
    tag: "Novo",
    description: "Cancelamento de ruido e 28h de bateria.",
    tone: "sky",
  },
  {
    id: "p-04",
    name: "Halo Watch",
    category: "smart",
    price: "R$ 899",
    priceNote: "ou 10x de R$ 89,90",
    description: "Saude, treinos e notificacoes em tempo real.",
    tone: "lime",
  },
  {
    id: "p-05",
    name: "Vibe Speaker",
    category: "audio",
    price: "R$ 699",
    priceNote: "ou 10x de R$ 69,90",
    tag: "Som 360",
    description: "Potencia de 40W e resistencia a agua.",
    tone: "sun",
  },
  {
    id: "p-06",
    name: "Pixel Grip Case",
    category: "acessorios",
    price: "R$ 129",
    priceNote: "ou 3x de R$ 43,00",
    description: "Case fosca com borda anti-impacto.",
    tone: "sky",
  },
  {
    id: "p-07",
    name: "Sonic Charger 65W",
    category: "acessorios",
    price: "R$ 189",
    priceNote: "ou 4x de R$ 47,25",
    tag: "Carga turbo",
    description: "Carregamento rapido com 2 portas USB-C.",
    tone: "lime",
  },
  {
    id: "p-08",
    name: "Lumen Bar",
    category: "smart",
    price: "R$ 349",
    priceNote: "ou 6x de R$ 58,17",
    tag: "Ambiente",
    description: "Luz inteligente com 16M de cores.",
    tone: "sun",
  },
  {
    id: "p-09",
    name: "Nova X Lite",
    category: "ofertas",
    price: "R$ 1.699",
    priceNote: "ou 12x de R$ 141,58",
    tag: "Oferta",
    description: "Versao leve com desempenho equilibrado.",
    tone: "grape",
  },
  {
    id: "p-10",
    name: "Echo Dock",
    category: "ofertas",
    price: "R$ 219",
    priceNote: "ou 5x de R$ 43,80",
    tag: "Combo",
    description: "Base 3-em-1 para recarga e som.",
    tone: "sky",
  },
];

const toneStyles: Record<Product["tone"], { halo: string; chip: string }> = {
  lime: {
    halo: "bg-lime-200/80",
    chip: "border-lime-200 text-lime-800",
  },
  sun: {
    halo: "bg-amber-200/80",
    chip: "border-amber-200 text-amber-800",
  },
  sky: {
    halo: "bg-sky-200/80",
    chip: "border-sky-200 text-sky-800",
  },
  grape: {
    halo: "bg-fuchsia-200/80",
    chip: "border-fuchsia-200 text-fuchsia-800",
  },
};

const getCategoryLabel = (id: string) =>
  categories.find((category) => category.id === id)?.label ?? "Tudo";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawCategory = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const selectedCategory = rawCategory && rawCategory !== "todos" ? rawCategory : "";

  const filteredProducts = selectedCategory
    ? products.filter((product) => product.category === selectedCategory)
    : products;

  return (
    <div className={`${spaceGrotesk.className} min-h-screen bg-[#f7f7f5] px-4 pb-12 pt-6 text-slate-900 md:px-8`}>
      <main className="mx-auto w-full max-w-6xl">
        <header className="rounded-[28px] border border-slate-200 bg-white px-6 py-5 shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-400 text-lg font-semibold text-slate-900">
                IS
              </div>
              <div>
                <h1 className="text-2xl font-semibold">Loja Isaac Sales</h1>
                <p className="text-sm text-slate-500">Tecnologia com entrega rapida e pagamento flexivel</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                {getCategoryLabel(rawCategory ?? "todos")}
              </div>
              <button
                type="button"
                className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white"
              >
                Entrar
              </button>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex-1">
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
                Busque por produto ou categoria
              </div>
            </div>
            <div className="flex gap-2">
              <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs text-slate-500">
                Frete em 24h
              </div>
              <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs text-slate-500">
                Pix com 5% off
              </div>
            </div>
          </div>
        </header>

        <section className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Categorias</h2>
            <span className="text-xs text-slate-500">{filteredProducts.length} itens</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((category) => {
              const isActive =
                category.id === "todos"
                  ? !selectedCategory
                  : selectedCategory === category.id;

              return (
                <a
                  key={category.id}
                  href={`/store?category=${category.id}`}
                  className={`rounded-full px-4 py-2 text-sm transition ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                  }`}
                >
                  {category.label}
                </a>
              );
            })}
          </div>
        </section>

        <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const tones = toneStyles[product.tone];
            return (
              <article
                key={product.id}
                className="group rounded-[24px] border border-slate-200 bg-white p-4 shadow-[0_16px_40px_rgba(15,23,42,0.08)] transition hover:-translate-y-1"
              >
                <div className="relative overflow-hidden rounded-[18px] border border-slate-100 bg-slate-50 p-4">
                  <div className={`absolute -right-10 -top-10 h-24 w-24 rounded-full blur-2xl ${tones.halo}`} />
                  <div className={`absolute -left-12 bottom-0 h-20 w-20 rounded-full blur-2xl ${tones.halo}`} />
                  <div className="relative flex h-28 items-center justify-center text-sm font-semibold text-slate-500">
                    Preview
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{product.name}</h3>
                  {product.tag ? (
                    <span
                      className={`rounded-full border px-2 py-1 text-[11px] uppercase tracking-[0.2em] ${tones.chip}`}
                    >
                      {product.tag}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-sm text-slate-600">{product.description}</p>
                <div className="mt-4">
                  <div className="text-xl font-semibold text-slate-900">{product.price}</div>
                  <div className="text-xs text-slate-500">{product.priceNote}</div>
                </div>
                <button
                  type="button"
                  className="mt-5 w-full rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-white"
                >
                  Comprar
                </button>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
