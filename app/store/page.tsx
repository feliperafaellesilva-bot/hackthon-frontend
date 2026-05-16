"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import AssistantOrb from "../components/AssistantOrb";

const categories = [
  { id: "todos", label: "Tudo" },
  { id: "celulares", label: "Celulares e Smartphones" },
  { id: "tablets", label: "Tablets" },
  { id: "smartwatches", label: "Smartwatches" },
  { id: "acessorios", label: "Acessórios" },
];

const brands = ["Samsung", "Apple", "Motorola", "Lenovo", "Xiaomi"];

type Product = {
  id: string;
  name: string;
  category: string;
  originalPrice: number;
  pixPrice: number;
  installments: number;
  installmentValue: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  tag?: string;
  techSpecs: string[];
};

const imageLinks = [
  'https://fastshopbr.vtexassets.com/arquivos/ids/4687066/0_be0bb406-4306-4d11-898b-2dcda325f682.jpeg.jpg',
  'https://fastshopbr.vtexassets.com/arquivos/ids/4687067/1_4bd17dcd-1b75-44e8-8c3b-f0776634a61e.jpeg.jpg',
  'https://fastshopbr.vtexassets.com/arquivos/ids/4687068/2_2603b2a1-e359-4181-b95e-a232b2cc653c.jpeg.jpg',
  'https://fastshopbr.vtexassets.com/arquivos/ids/4687069/3_40221a38-b91e-44d3-8db9-2113555ae9ed.jpeg.jpg',
  'https://fastshopbr.vtexassets.com/arquivos/ids/4687070/4_fc8594c8-a557-4413-8cd6-b5dc7be4f204.jpeg.jpg',
  'https://fastshopbr.vtexassets.com/arquivos/ids/4687071/5_76d93259-2b18-4d4f-837f-5b1ba3b687bb.jpeg.jpg',
  'https://fastshopbr.vtexassets.com/arquivos/ids/4687072/6_fc211aaf-03e7-4157-8ce9-bb8baf32d8c2.jpeg.jpg',
  'https://fastshopbr.vtexassets.com/arquivos/ids/4687073/7_fcafe524-7453-43de-b1e5-b350dee22ff3.jpeg.jpg',
  'https://fastshopbr.vtexassets.com/arquivos/ids/4687074/8_151da340-302a-4c81-9e38-aac229c7753b.jpeg.jpg',
  'https://fastshopbr.vtexassets.com/arquivos/ids/4687075/9_a18728ad-ea9e-4832-ae87-45e7bdbf2ead.jpeg.jpg'
];

const products: Product[] = [
  {
    id: "p-01",
    name: "Smartphone Samsung Galaxy S23 5G 256GB Tela 6.1''",
    category: "celulares",
    originalPrice: 5999.00,
    pixPrice: 2999.00,
    installments: 10,
    installmentValue: 333.22,
    rating: 4.8,
    reviewCount: 156,
    imageUrl: imageLinks[0],
    tag: "Oferta",
    techSpecs: ["Tela Dynamic AMOLED 2X de 6.1\"", "Processador Snapdragon 8 Gen 2", "Câmera Tripla Traseira (50MP + 12MP + 10MP)", "Bateria de 3.900mAh com carregamento rápido", "Resistência à água IP68"],
  },
  {
    id: "p-02",
    name: "Apple iPhone 15 Pro Max 256GB Titânio Natural",
    category: "celulares",
    originalPrice: 10999.00,
    pixPrice: 8549.05,
    installments: 12,
    installmentValue: 749.91,
    rating: 5.0,
    reviewCount: 342,
    imageUrl: imageLinks[1],
    techSpecs: ["Tela Super Retina XDR de 6.7\" com ProMotion", "Design em Titânio de grau aeroespacial", "Processador A17 Pro", "Sistema de Câmera Pro com lente teleobjetiva de 5x", "Conector USB-C compatível com USB 3"],
  },
  {
    id: "p-03",
    name: "Smartphone Motorola Moto G84 5G 256GB Grafite",
    category: "celulares",
    originalPrice: 1999.00,
    pixPrice: 1399.00,
    installments: 10,
    installmentValue: 155.44,
    rating: 4.5,
    reviewCount: 89,
    imageUrl: imageLinks[2],
    techSpecs: ["Tela pOLED de 6.5\" com taxa de 120Hz", "Processador Snapdragon 695 5G", "Câmera principal de 50MP com OIS", "Bateria de 5.000mAh e carregador TurboPower", "Design premium ultraleve"],
  },
  {
    id: "p-04",
    name: "Samsung Galaxy Tab S9 FE Wi-Fi 128GB Cinza",
    category: "tablets",
    originalPrice: 3499.00,
    pixPrice: 2499.00,
    installments: 10,
    installmentValue: 277.66,
    rating: 4.7,
    reviewCount: 45,
    imageUrl: imageLinks[3],
    tag: "Lançamento",
    techSpecs: ["Tela LCD de 10.9\" com 90Hz", "Acompanha S Pen resistente à água e poeira", "Bateria de longa duração com carregamento rápido", "Processador Exynos 1380", "Armazenamento de 128GB (expansível via MicroSD)"],
  },
  {
    id: "p-05",
    name: "Apple Watch Series 9 GPS 41mm Caixa de Alumínio",
    category: "smartwatches",
    originalPrice: 4999.00,
    pixPrice: 3899.00,
    installments: 12,
    installmentValue: 361.01,
    rating: 4.9,
    reviewCount: 112,
    imageUrl: imageLinks[4],
    techSpecs: ["Gesto de Dois Toques para controle fácil", "Tela duas vezes mais brilhante que a geração anterior", "Processador S9 SiP", "Sensor de temperatura e monitoramento de oxigênio", "Resistente à água (50 metros)"],
  },
  {
    id: "p-06",
    name: "Tablet Lenovo Tab P11 Plus 64GB Grafite",
    category: "tablets",
    originalPrice: 1899.00,
    pixPrice: 1349.00,
    installments: 10,
    installmentValue: 149.88,
    rating: 4.4,
    reviewCount: 67,
    imageUrl: imageLinks[5],
    techSpecs: ["Tela 2K de 11\"", "Quatro alto-falantes estéreo com Dolby Atmos", "Processador MediaTek Helio G90T", "Bateria de 7.700mAh com até 15h de uso", "Design fino em liga de alumínio"],
  },
  {
    id: "p-07",
    name: "Smartphone Xiaomi Redmi Note 13 128GB",
    category: "celulares",
    originalPrice: 1599.00,
    pixPrice: 1199.00,
    installments: 10,
    installmentValue: 133.22,
    rating: 4.6,
    reviewCount: 201,
    imageUrl: imageLinks[6],
    techSpecs: ["Tela AMOLED de 6.67\" com 120Hz", "Câmera principal de 108MP", "Bateria de 5.000mAh e carregador rápido", "Processador Snapdragon 685", "Sensor de digitais na tela"],
  },
  {
    id: "p-08",
    name: "Samsung Galaxy Watch6 Classic LTE 47mm",
    category: "smartwatches",
    originalPrice: 2999.00,
    pixPrice: 1999.00,
    installments: 10,
    installmentValue: 222.11,
    rating: 4.8,
    reviewCount: 54,
    imageUrl: imageLinks[7],
    techSpecs: ["Catraca giratória clássica de aço inoxidável", "Monitoramento avançado de sono e composição corporal", "Tela Super AMOLED maior e mais brilhante", "Conectividade LTE (4G)", "Detectação de queda e SOS integrado"],
  },
  {
    id: "p-09",
    name: "Apple iPad Air 5ª Geração Wi-Fi 64GB",
    category: "tablets",
    originalPrice: 6999.00,
    pixPrice: 5399.00,
    installments: 12,
    installmentValue: 499.90,
    rating: 4.9,
    reviewCount: 188,
    imageUrl: imageLinks[8],
    techSpecs: ["Processador M1 poderoso da Apple", "Tela Liquid Retina de 10.9\" com True Tone", "Câmera frontal Ultra Angular de 12MP com Palco Central", "Compatível com Apple Pencil (2ª geração)", "Touch ID integrado no botão superior"],
  },
  {
    id: "p-10",
    name: "Carregador Samsung Super Fast Charging 25W",
    category: "acessorios",
    originalPrice: 199.00,
    pixPrice: 129.00,
    installments: 2,
    installmentValue: 64.50,
    rating: 4.8,
    reviewCount: 312,
    imageUrl: imageLinks[9],
    techSpecs: ["Potência máxima de 25W para Super Fast Charging", "Compatível com dispositivos USB-C", "Design compacto e seguro contra sobretensão", "Não acompanha cabo na caixa", "Bivolt automático"],
  },
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};

function getCategoryLabel(categories: {id: string, label: string}[], id: string) {
  return categories.find((c) => c.id === id)?.label || "Tudo";
}

function StoreContent() {
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get("category");
  const selectedCategory = rawCategory && rawCategory !== "todos" ? rawCategory : "";

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [freightStatus, setFreightStatus] = useState<"idle" | "loading" | "done">("idle");
  const [cepInput, setCepInput] = useState("");
  const [cartItems, setCartItems] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const cartTotal = cartItems.reduce((acc, item) => acc + item.pixPrice, 0);
  
  const removeFromCart = (indexToRemove: number) => {
    setCartItems(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const filteredProducts = selectedCategory
    ? products.filter((product) => product.category === selectedCategory)
    : products;

  const handleFreightCheck = () => {
    if (!cepInput) return;
    setFreightStatus("loading");
    setTimeout(() => {
      setFreightStatus("done");
    }, 1200);
  };

  return (
    <>
      <div className="min-h-screen bg-[#f3f4f6] font-sans text-slate-800">
        {/* Header Estilo E-commerce */}
        <header className="sticky top-0 z-50 bg-white shadow-sm">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-4 py-4 md:px-8">
            <Link href="/store" className="flex items-center gap-2">
              <Image 
                src="/logo-isaac.png" 
                alt="Isaac Shop Logo" 
                width={180} 
                height={60} 
                className="h-12 w-auto object-contain"
                priority
              />
            </Link>
            
            <div className="flex flex-1 items-center gap-6">
              <div className="flex w-full max-w-2xl items-center rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 transition-colors focus-within:border-red-500 focus-within:bg-white">
                <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input 
                  type="text" 
                  placeholder="O que você está procurando?" 
                  className="w-full bg-transparent px-3 text-sm outline-none placeholder:text-slate-400"
                />
              </div>
              <AssistantOrb />
            </div>

            <div className="flex items-center gap-4 text-sm font-medium">
              <button className="hidden items-center gap-2 text-slate-600 hover:text-red-600 md:flex">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Minha Conta</span>
              </button>
              <div className="relative">
                <button 
                  onClick={() => setIsCartOpen(!isCartOpen)}
                  className="flex items-center gap-2 text-slate-600 hover:text-red-600"
                >
                  <div className="relative">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    {cartItems.length > 0 && (
                      <span className="absolute -right-2 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                        {cartItems.length}
                      </span>
                    )}
                  </div>
                  <span className="hidden md:inline">Carrinho</span>
                </button>

                {/* Dropdown do Carrinho */}
                {isCartOpen && (
                  <div className="absolute right-0 top-full mt-4 w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                    <h3 className="mb-3 font-bold text-slate-800">Seu Carrinho</h3>
                    {cartItems.length === 0 ? (
                      <p className="text-sm text-slate-500">O carrinho está vazio.</p>
                    ) : (
                      <>
                        <ul className="mb-4 flex max-h-60 flex-col gap-3 overflow-y-auto pr-2">
                          {cartItems.map((item, index) => (
                            <li key={index} className="flex items-center gap-3 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                              <div className="relative h-12 w-12 shrink-0 rounded bg-slate-50 p-1">
                                <Image src={item.imageUrl} alt={item.name} fill className="object-contain" />
                              </div>
                              <div className="flex-1">
                                <h4 className="line-clamp-1 text-xs font-medium text-slate-800">{item.name}</h4>
                                <div className="text-sm font-bold text-green-600">{formatCurrency(item.pixPrice)}</div>
                              </div>
                              <button 
                                onClick={() => removeFromCart(index)}
                                className="text-slate-300 hover:text-red-500"
                                title="Remover"
                              >
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </li>
                          ))}
                        </ul>
                        <div className="border-t border-slate-100 pt-3">
                          <div className="mb-3 flex items-center justify-between font-bold text-slate-800">
                            <span>Total (Pix):</span>
                            <span className="text-green-600">{formatCurrency(cartTotal)}</span>
                          </div>
                          <button className="w-full rounded-lg bg-red-600 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-700">
                            Finalizar Compra
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8">
          <div className="mb-6 flex items-center text-sm text-slate-500">
            <span>Home</span>
            <span className="mx-2">&gt;</span>
            <span className="font-medium text-slate-900">{getCategoryLabel(categories, rawCategory ?? "todos")}</span>
          </div>

          <div className="flex flex-col gap-8 md:flex-row">
            {/* Sidebar */}
            <aside className="w-full shrink-0 md:w-64">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-800">Categorias</h3>
                <ul className="flex flex-col gap-2">
                  {categories.map((category) => {
                    const isActive = category.id === "todos" ? !selectedCategory : selectedCategory === category.id;
                    return (
                      <li key={category.id}>
                        <Link 
                          href={`/store?category=${category.id}`}
                          className={`flex items-center text-sm ${isActive ? "font-semibold text-red-600" : "text-slate-600 hover:text-red-600"}`}
                        >
                          <span className={`mr-2 h-1.5 w-1.5 rounded-full ${isActive ? "bg-red-600" : "bg-transparent"}`}></span>
                          {category.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <hr className="my-5 border-slate-100" />

                <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-800">Marcas</h3>
                <ul className="flex flex-col gap-3">
                  {brands.map((brand) => (
                    <li key={brand} className="flex items-center gap-3">
                      <input type="checkbox" id={`brand-${brand}`} className="h-4 w-4 rounded border-slate-300 text-red-600 focus:ring-red-500" />
                      <label htmlFor={`brand-${brand}`} className="text-sm text-slate-600">{brand}</label>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            {/* Grid de Produtos */}
            <section className="flex-1">
              <div className="mb-6 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
                <span className="text-sm font-medium text-slate-600">
                  <strong>{filteredProducts.length}</strong> produtos encontrados
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">Ordenar por:</span>
                  <select className="rounded border-none bg-slate-50 px-2 py-1 text-sm font-medium text-slate-700 outline-none ring-1 ring-slate-200 focus:ring-red-500">
                    <option>Mais Relevantes</option>
                    <option>Menor Preço</option>
                    <option>Maior Preço</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <article
                    key={product.id}
                    className="group relative flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                  >
                    {/* Favorito */}
                    <button className="absolute right-4 top-4 z-10 text-slate-300 hover:text-red-500">
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>

                    {/* Tags */}
                    {product.tag && (
                      <span className="absolute left-4 top-4 z-10 rounded bg-red-600 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                        {product.tag}
                      </span>
                    )}

                    <div className="relative mb-4 flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-white p-2">
                      <Image 
                        src={product.imageUrl} 
                        alt={product.name}
                        fill
                        className="object-contain transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      />
                    </div>

                    {/* Avaliação */}
                    <div className="mb-2 flex items-center gap-1">
                      <div className="flex text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <svg key={i} className={`h-3 w-3 ${i < Math.floor(product.rating) ? 'fill-current' : 'text-slate-200'}`} viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="text-[11px] text-slate-400">({product.reviewCount})</span>
                    </div>

                    <h3 className="mb-4 line-clamp-2 min-h-[40px] text-sm font-medium text-slate-800 group-hover:text-red-600">
                      {product.name}
                    </h3>

                    <div className="mt-auto">
                      <div className="text-xs text-slate-400 line-through">
                        {formatCurrency(product.originalPrice)}
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-bold tracking-tight text-green-600">
                          {formatCurrency(product.pixPrice)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        à vista no Pix
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        ou {product.installments}x de {formatCurrency(product.installmentValue)}
                      </div>
                    </div>

                    <button 
                      onClick={() => setSelectedProduct(product)}
                      className="mt-4 w-full rounded bg-red-600 py-2 text-sm font-bold text-white transition-colors hover:bg-red-700"
                    >
                      Comprar
                    </button>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* Pop-up (Modal) de Produto */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl md:flex-row">
            {/* Botão de Fechar */}
            <button 
              onClick={() => {
                setSelectedProduct(null);
                setFreightStatus("idle");
                setCepInput("");
              }}
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Lado Esquerdo: Imagem */}
            <div className="flex w-full items-center justify-center bg-slate-50 p-8 md:w-2/5">
              <div className="relative aspect-square w-full max-w-xs">
                <Image 
                  src={selectedProduct.imageUrl} 
                  alt={selectedProduct.name}
                  fill
                  className="object-contain"
                />
              </div>
            </div>

            {/* Lado Direito: Detalhes */}
            <div className="flex w-full flex-col overflow-y-auto p-6 md:w-3/5 md:p-8">
              <h2 className="text-2xl font-bold text-slate-800">{selectedProduct.name}</h2>
              
              <div className="mt-2 flex items-center gap-2">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className={`h-4 w-4 ${i < Math.floor(selectedProduct.rating) ? 'fill-current' : 'text-slate-200'}`} viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-sm text-slate-500">({selectedProduct.reviewCount} avaliações)</span>
              </div>

              <div className="mt-6 rounded-lg border border-slate-100 bg-slate-50 p-4">
                <div className="text-sm text-slate-500 line-through">
                  De: {formatCurrency(selectedProduct.originalPrice)}
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-bold tracking-tight text-green-600">
                    {formatCurrency(selectedProduct.pixPrice)}
                  </span>
                  <span className="text-sm font-medium text-green-600">no Pix</span>
                </div>
                <div className="mt-2 text-sm text-slate-600">
                  ou {selectedProduct.installments}x de {formatCurrency(selectedProduct.installmentValue)} sem juros
                </div>
              </div>

              {/* Descrição Técnica */}
              <div className="mt-6">
                <h3 className="mb-2 font-semibold text-slate-800">Especificações Técnicas:</h3>
                <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
                  {selectedProduct.techSpecs.map((spec, i) => (
                    <li key={i}>{spec}</li>
                  ))}
                </ul>
              </div>

              {/* Consulta de Frete */}
              <div className="mt-6 border-t border-slate-100 pt-6">
                <h3 className="mb-3 font-semibold text-slate-800">Consultar Frete ou Retirada</h3>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={cepInput}
                    onChange={(e) => setCepInput(e.target.value.replace(/\D/g, '').substring(0, 8))}
                    placeholder="Digite seu CEP" 
                    className="w-40 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-red-500"
                  />
                  <button 
                    onClick={handleFreightCheck}
                    disabled={cepInput.length !== 8}
                    className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-900 disabled:opacity-50"
                  >
                    Calcular
                  </button>
                </div>
                
                {freightStatus === "loading" && (
                  <div className="mt-3 text-sm text-slate-500">Calculando frete...</div>
                )}
                {freightStatus === "done" && (
                  <div className="mt-3 space-y-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                    <div className="flex justify-between font-medium">
                      <span>Entrega Padrão (2 a 4 dias)</span>
                      <span>R$ 15,90</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>Retirada em Loja (Em até 2h)</span>
                      <span className="text-green-600">Grátis</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Ações */}
              <div className="mt-auto pt-8">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button 
                    onClick={() => {
                      if (selectedProduct) setCartItems(prev => [...prev, selectedProduct]);
                      setSelectedProduct(null);
                      setFreightStatus("idle");
                      setCepInput("");
                      setIsCartOpen(true); // Abre o dropdown para mostrar que foi adicionado
                    }}
                    className="flex-1 rounded-xl border border-red-600 bg-white py-3.5 font-bold text-red-600 transition-colors hover:bg-red-50"
                  >
                    Adicionar ao Carrinho
                  </button>
                  <button className="flex-1 rounded-xl bg-red-600 py-3.5 font-bold text-white shadow-md shadow-red-600/20 transition-colors hover:bg-red-700">
                    Comprar Agora
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f3f4f6] flex items-center justify-center">Carregando...</div>}>
      <StoreContent />
    </Suspense>
  );
}
