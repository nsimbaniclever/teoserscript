// src/app/page.tsx
"use client";

import { useRouter } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import { parts, totalTopics } from "@/content/doctorate";
import { theme } from "@/content/theme";
import { useProgress } from "@/lib/progress";
import PartCard from "@/components/PartCard";
import Particles from "@/components/Particles";

// ─── MAPEAMENTO ID → ROTA ───
const ID_PARA_ROTA: Record<string, string> = {
  fundamentos: 'fundamentos',
  matematica: 'matematica',
  algoritmos: 'algoritmos',
  ml: 'machine-learning',
  'ml-inter': 'machine-learning-intermediario',
  'ml-adv': 'machine-learning-avancado',
  federado: 'federado',
  database: 'database',
  redes: 'redes',
  rede: 'rede',
  arquitetura: 'arquitetura',
  engenharia: 'engenharia',
  'engenharia-dados': 'engenharia-dados',
};

export default function Home() {
  const router = useRouter();
  const { done, toggle } = useProgress();

  const total = totalTopics || 1;
  const pct = Math.round((done.length / total) * 100);

  const filteredParts = parts.filter((p) =>
    ["fundamentos", "matematica", "algoritmos", 'engenharia-dados', "ml", "ml-inter", "ml-adv", "federado", "database", "redes", "rede", "arquitetura", "engenharia"].includes(p.id)
  );

  return (
    <main className="relative min-h-screen overflow-x-clip">
      {/* ─── BLOBS DE FUNDO ─── */}
      <div className="blob left-[-10%] top-[-10%] h-[45vh] w-[45vh] bg-violet-600/25" />
      <div className="blob right-[-10%] top-[30%] h-[40vh] w-[40vh] bg-cyan-500/20" style={{ animationDelay: "-8s" }} />
      <Particles />

      {/* ─── RADIAL GRADIENT DINÂMICO ─── */}
      <div
        className="fixed inset-0 -z-10"
        style={{ background: "#050510" }}
      />

      {/* ─── LOGO CENTRALIZADO ─── */}
      <div className="flex justify-center pt-8 md:pt-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/20"
            style={{ background: "linear-gradient(135deg, #8b5cf6, #6d28d9)" }}
          >
            <span className="text-xl font-black text-white">T</span>
          </div>
          <span className="text-2xl font-bold text-white/90 tracking-tight">
            TeoScript <span className="text-[#fbbf24]">Labs</span>
          </span>
        </motion.div>
      </div>

      {/* ─── CONTEÚDO PRINCIPAL ─── */}
      <section className="mx-auto max-w-6xl px-3 pb-44 pt-10 md:px-4 md:pt-16">
        <LayoutGroup>
          <motion.div
            key="grid"
            className="grid w-full gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3"
          >
            {filteredParts.map((p, i) => (
              <PartCard
                key={p.id}
                part={p}
                index={i}
                done={done}
                onSelect={() => {
                  // ─── NAVEGA DIRETO PARA A PÁGINA DA MATÉRIA ───
                  const rota = ID_PARA_ROTA[p.id] || p.id;
                  router.push(`/${rota}`);
                }}
              />
            ))}
          </motion.div>
        </LayoutGroup>
      </section>
    </main>
  );
}