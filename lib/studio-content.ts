/** Copy and data for the main studio page (route "/"). Portuguese (PT-BR). */

export const studio = {
  name: "SouthLight Interactive",
  est: "2026",
  headline: ["Jogos onde a mente", "do jogador é o cenário."],
  lede:
    "Estúdio independente de terror focado em experiências psicológicas e de sobrevivência em primeira pessoa, construindo tensão através de som, atmosfera e presença tátil.",
  facts: [
    { value: "2026", label: "Fundação" },
    { value: "6", label: "Pessoas" },
    { value: "2", label: "Jogos" },
  ],
  statement:
    "A SouthLight Interactive nasceu como um estúdio indie de horror dedicado à direção atmosférica rigorosa. Rejeitamos o susto descartável para construir desconforto através de iluminação fria, narrativa fragmentada e resposta sonora em tempo real.",
  closing:
    "Criamos jogos onde a mente do jogador é o cenário principal — e o silêncio pesa tanto quanto o que espreita no escuro.",
} as const;

export const navLinks = [
  { id: "estudio", label: "Estúdio" },
  { id: "jogos", label: "Jogos" },
  { id: "principios", label: "Princípios" },
  { id: "equipe", label: "Equipe" },
] as const;

export const distimia = {
  title: "Distimia",
  tagline: "Terror atmosférico em primeira pessoa.",
  status: "Em produção",
  intro:
    "Distimia é um terror psicológico em primeira pessoa centrado em paranoia, deterioração da memória e áudio espacial. O silêncio pesa tanto quanto o que espreita no escuro.",
  pillars: [
    { title: "Paranoia", text: "A sala muda fora do enquadramento. Você nunca tem certeza do que viu." },
    { title: "Memória em ruína", text: "O que o protagonista lembra se deteriora, e o jogo usa isso contra quem joga." },
    { title: "Áudio espacial", text: "O som antecipa o perigo antes dos olhos: ressonâncias metálicas, ruído analógico, respiração." },
  ],
  crew: ["Dev Hito", "Migz", "Legba", "Java", "Bruno", "Audrey"],
} as const;

export type Game = {
  index: string;
  title: string;
  genre: string;
  status: string;
  live: boolean;
  text: string;
  href: string | null;
  preview: string;
  previewFit: "cover" | "contain";
};

export const games: Game[] = [
  {
    index: "01",
    title: "Distimia",
    genre: "Terror atmosférico em primeira pessoa",
    status: "Em produção",
    live: true,
    text:
      "Paranoia, deterioração da memória e áudio espacial. É o projeto atual de toda a equipe.",
    href: "/distimia",
    preview: "/assets/brand/distimia-logo.png",
    previewFit: "contain",
  },
  {
    index: "02",
    title: "Guilty",
    genre: "Survival horror narrativo",
    status: "Pausado",
    live: false,
    text:
      "Inspirado em The Last of Us e Resident Evil, com gráficos de PS2. Mais história do que terror. Pausado, com devlogs em página própria.",
    href: "/guilty",
    preview: "/assets/images/devlog/the-beginning-poster.webp",
    previewFit: "cover",
  },
];

export const principles = [
  {
    index: "01",
    title: "Tensão sustentada",
    text:
      "Recusamos sustos descartáveis e previsíveis. Preferimos a asfixia gradual: corredores onde o silêncio pesa, luzes frias que falham no limite da visão e a certeza incômoda de que a sala mudou fora do enquadramento.",
  },
  {
    index: "02",
    title: "Interface diegética",
    text:
      "Documentos, pistas e equipamentos pertencem às mãos do protagonista, nunca a menus invasivos. Cada papel amassado, lanterna ou registro em cena sustenta a presença contínua dentro do pesadelo.",
  },
  {
    index: "03",
    title: "Som como entidade",
    text:
      "A paisagem acústica antecipa o perigo antes dos olhos. Ressonâncias metálicas, ruídos analógicos e o peso da respiração conduzem o ritmo emocional de cada ambiente em Distimia e Guilty.",
  },
] as const;

export const team = [
  {
    name: "Dev Hito",
    role: "Direção e programação",
    text:
      "Direção principal dos jogos ao lado de Migz e programação de sistemas, gameplay e arquitetura técnica de Distimia e Guilty.",
  },
  {
    name: "Migz",
    role: "Direção",
    text:
      "Direção principal dos jogos ao lado de Dev Hito, conduzindo a visão criativa, o ritmo de terror psicológico e a experiência central.",
  },
  {
    name: "Legba",
    role: "Roteiro",
    text:
      "Escrita de roteiro, construção psicológica dos personagens, diálogos, documentos diegéticos e mitologia narrativa do estúdio.",
  },
  {
    name: "Java",
    role: "Composição musical",
    text:
      "Trilha sonora original, identidade acústica sombria e temas musicais que sustentam a tensão de Distimia e Guilty.",
  },
  {
    name: "Bruno",
    role: "Programação",
    text:
      "Sistemas de jogo, mecânicas interativas, lógica de eventos e implementação técnica ao lado de Dev Hito.",
  },
  {
    name: "Audrey",
    role: "Modelagem 3D",
    text:
      "Cenários, objetos diegéticos e ativos tridimensionais que dão forma física aos mundos da SouthLight Interactive.",
  },
] as const;
