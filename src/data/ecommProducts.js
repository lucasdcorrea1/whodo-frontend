// src/data/ecommProducts.js

export const HERO_VIDEO = "/animation/0000-0220.webm";

// VÍDEOS REAIS
export const CINZA_VIDEO = "/animation/camiseta-cinza-250frames.mkv";
export const AZUL_ROXO_VIDEO = "/animation/Groufish-Azul-roxo.mkv";

// ATUALIZAÇÃO AQUI ✔️
export const PRETO_VIDEO = "/animation/Growblack.mkv"; 
// antes: black0001-0250.mkv

export const VIBE_PRODUCTS = [
  {
    id: 1,
    name: "Stranger Things · Shadow Edition",
    color: "Preto Demogorgon",
    price: 149.9,
    originalPrice: 189.9,
    description:
      "Base preta profunda como o Mundo Invertido. Arte exclusiva que captura a essência sombria de Hawkins com impressão de alta qualidade que mantém os detalhes mesmo após várias lavagens.",
    highlights: [
      "Malha premium 240gsm",
      "Modelagem unissex com caimento atual",
      "Arte oficial Stranger Things em alta definição",
      "Conforto extremo para maratonas de séries",
    ],
    preSale: true,
    videoSrc: "/animation/Growblack.mkv",
  },
  {
    id: 2,
    name: "Stranger Things · Mind Flayer",
    color: "Cinza Upside Down",
    price: 159.9,
    originalPrice: 199.9,
    description:
      "Tom acinzentado inspirado nas sombras do Mundo Invertido. Arte detalhada que evoca o terror sobrenatural da série, perfeita para fãs que vivem entre os dois mundos.",
    highlights: [
      "Tecido premium fio penteado",
      "Edição limitada colecionável",
      "Arte exclusiva inspirada no Mind Flayer",
      "Cor neutra para estilo versátil",
    ],
    preSale: true,
    videoSrc: "/animation/camiseta-cinza-250frames.mkv",
  },
  {
    id: 3,
    name: "Stranger Things · Retro Edition",
    color: "Marrom Vintage 80s",
    price: 159.9,
    originalPrice: 199.9,
    description:
      "Cor vintage que remete aos anos 80 de Hawkins. Nostalgia e terror em uma peça única com paleta de cores que transporta você direto para a atmosfera da série.",
    highlights: [
      "Edição ultra limitada",
      "Paleta de cores vintage anos 80",
      "Arte nostálgica exclusiva",
      "Perfeita para colecionadores",
    ],
    preSale: true,
    videoSrc: "/animation/Groufish-Azul-roxo.mkv",
  },
];
