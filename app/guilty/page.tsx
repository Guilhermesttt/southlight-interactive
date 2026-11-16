import type { Metadata } from "next";
import GuiltyPage from "@/components/studio-site/GuiltyPage";
import "../studio.css";

export const metadata: Metadata = {
  title: "Guilty — Survival horror | SouthLight Interactive",
  description:
    "Guilty é um survival horror narrativo com gráficos de PS2, inspirado em The Last of Us e Resident Evil. Projeto pausado; o arquivo de desenvolvimento segue aberto.",
};

export default function Page() {
  return <GuiltyPage />;
}
