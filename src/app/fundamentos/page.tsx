// src/app/fundamentos/page.tsx
'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ChevronDown } from 'lucide-react'
import { parts } from '@/content/doctorate'

// ─── COR DO TEMA ───
const COR = '#8b7355'

// ─── SÍMBOLOS FLUTUANTES ───
const SYMBOLS = ['💻', '⌨️', '⚡', '🔧', '📊', '🧩', '0️⃣', '1️⃣', 'CPU', 'RAM', 'SSD', '💾', '🖥️', '🔌', '⚙️']

type Simbolo = {
  symbol: string
  x: number
  y: number
  size: number
  delay: number
  direction: 'up' | 'down' | 'left' | 'right' | 'diagonal'
}

export default function FundamentosPage() {
  // ─── HOOKS PRIMEIRO (regra do React: nunca depois de return) ───
  const [subtemasAbertos, setSubtemasAbertos] = useState<string[]>([])
  const [subsubtemasAbertos, setSubsubtemasAbertos] = useState<string[]>([])
  const [simbolos, setSimbolos] = useState<Simbolo[]>([])

  useEffect(() => {
    const directions: Simbolo['direction'][] = ['up', 'down', 'left', 'right', 'diagonal']
    const items: Simbolo[] = SYMBOLS.map(symbol => ({
      symbol,
      x: 5 + Math.random() * 90,
      y: 5 + Math.random() * 90,
      size: 20 + Math.random() * 32,
      delay: Math.random() * 8,
      direction: directions[Math.floor(Math.random() * directions.length)],
    }))
    setSimbolos(items)
  }, [])

  const part = parts.find(p => p.id === 'fundamentos')

  // ─── GUARD DEPOIS DOS HOOKS ───
  if (!part) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white/80">Tema não encontrado</h1>
          <p className="text-white/40 mt-2">O tema &quot;fundamentos&quot; não existe no doctorate.ts</p>
        </div>
      </div>
    )
  }

  const toggleSubtema = (id: string) => {
    setSubtemasAbertos(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    )
  }

  const toggleSubsubtema = (id: string) => {
    setSubsubtemasAbertos(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    )
  }

  const totalTopicos = part.sections.reduce((acc, st) => acc + st.topics.length, 0)
  const totalAulas = part.sections.reduce(
    (acc, st) => acc + st.topics.reduce((s, t) => s + t.aulas.length, 0),
    0
  )

  return (
    <div className="min-h-screen bg-[#0a0a0f] relative overflow-hidden">
      {/* ─── FUNDO COM GRADIENTES ─── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0" style={{
          background: `
            radial-gradient(circle at 20% 30%, rgba(139, 115, 85, 0.08) 0%, transparent 50%),
            radial-gradient(circle at 80% 70%, rgba(139, 115, 85, 0.06) 0%, transparent 40%),
            radial-gradient(circle at 50% 50%, rgba(139, 115, 85, 0.04) 0%, transparent 60%)
          `
        }} />
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(139, 115, 85, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(139, 115, 85, 0.04) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }} />
      </div>

      {/* ─── SÍMBOLOS FLUTUANTES ─── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {simbolos.map((item, index) => {
          let xMovement: number[] = []
          let yMovement: number[] = []
          switch (item.direction) {
            case 'up':
              xMovement = [0, (Math.random() - 0.5) * 100, 0]
              yMovement = [0, -120 - Math.random() * 100, 0]
              break
            case 'down':
              xMovement = [0, (Math.random() - 0.5) * 100, 0]
              yMovement = [0, 120 + Math.random() * 100, 0]
              break
            case 'left':
              xMovement = [0, -120 - Math.random() * 100, 0]
              yMovement = [0, (Math.random() - 0.5) * 100, 0]
              break
            case 'right':
              xMovement = [0, 120 + Math.random() * 100, 0]
              yMovement = [0, (Math.random() - 0.5) * 100, 0]
              break
            default:
              xMovement = [0, (Math.random() - 0.5) * 160, 0]
              yMovement = [0, (Math.random() - 0.5) * 160, 0]
          }

          return (
            <motion.span
              key={index}
              className="absolute font-bold select-none"
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                fontSize: item.size,
                color: COR,
                opacity: 0.04,
                textShadow: '0 0 40px rgba(139, 115, 85, 0.15)',
              }}
              animate={{ x: xMovement, y: yMovement, rotate: [0, 360, 0], opacity: [0.04, 0.15, 0.04] }}
              transition={{
                x: { duration: 8 + item.delay, repeat: Infinity, ease: 'easeInOut', delay: item.delay },
                y: { duration: 8 + item.delay, repeat: Infinity, ease: 'easeInOut', delay: item.delay },
                rotate: { duration: 12, repeat: Infinity, ease: 'linear' },
                opacity: { duration: 4, repeat: Infinity, ease: 'easeInOut', delay: item.delay },
              }}
            >
              {item.symbol}
            </motion.span>
          )
        })}
      </div>

      {/* ─── CONTEÚDO ─── */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-6 py-6">
        {/* ─── TOPO: Voltar + Logo ─── */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-full bg-[#8b7355] text-white hover:bg-[#6d5a42] hover:-translate-y-0.5 transition-all shadow-md hover:shadow-[#8b7355]/30"
          >
            <ArrowLeft size={16} /> Voltar
          </Link>

          <div className="hidden md:flex items-center gap-2 pb-1 border-b-2 border-white/10">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shadow-lg" style={{ background: COR }}>
              <span className="text-base font-black text-white">T</span>
            </div>
            <div>
              <span className="font-bold text-white/90 text-sm tracking-tight flex items-center gap-1">
                TeoScript <span className="text-[#fbbf24]">Labs</span>
              </span>
              <span className="block text-[8px] font-medium text-white/40 tracking-[0.25em] uppercase leading-none">
                Doctorate · Fundamentos
              </span>
            </div>
          </div>
        </div>

        {/* ─── CABEÇALHO ─── */}
        <motion.div
          className="bg-[#111827] rounded-2xl border border-white/5 shadow-lg overflow-hidden mb-8"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="h-1 w-full" style={{ background: 'linear-gradient(to right, #8b7355, #a08b7a, #c4b5a5, #8b7355)' }} />

          <div className="px-6 md:px-12 py-8 md:py-10 text-center relative">
            <div className="flex items-center justify-center gap-3 mb-2">
              <span className="text-5xl md:text-6xl">💾</span>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-white">
                Fundamentos de Computação
              </h1>
            </div>

            <div className="w-16 h-1 mx-auto rounded-full mb-3" style={{ background: COR }} />

            <p className="text-sm md:text-base text-white/40 max-w-2xl mx-auto">
              Conceitos fundamentais de computação, programação e estruturas de dados
            </p>

            <div className="flex flex-wrap justify-center gap-3 mt-4 text-xs">
              <span className="px-3 py-1 rounded-full border border-white/10 text-white/50">
                📚 {part.sections.length} temas
              </span>
              <span className="px-3 py-1 rounded-full border border-white/10 text-white/50">
                📖 {totalTopicos} tópicos
              </span>
              <span className="px-3 py-1 rounded-full border border-white/10 text-white/50">
                🎯 {totalAulas} aulas
              </span>
            </div>
          </div>
        </motion.div>

        {/* ─── SEÇÕES ─── */}
        <div className="space-y-3">
          {part.sections.map((section, sectionIndex) => {
            const isOpen = subtemasAbertos.includes(section.id)

            return (
              <motion.div
                key={section.id}
                className="bg-[#111827] rounded-xl border border-white/5 overflow-hidden hover:border-white/10 transition-all"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: sectionIndex * 0.06 }}
              >
                <button
                  onClick={() => toggleSubtema(section.id)}
                  className="w-full flex items-center justify-between gap-4 p-4 hover:bg-white/5 transition-colors"
                  style={{ borderLeft: isOpen ? `4px solid ${COR}` : '4px solid transparent' }}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="text-xl">📚</span>
                    <div className="text-left flex-1 min-w-0">
                      {/* ✅ NUMERAÇÃO MANTIDA COMO ESTAVA */}
                      <h3 className="text-sm md:text-base font-semibold text-white/90">
                        {sectionIndex + 1}. {section.title}
                      </h3>
                      <span className="text-xs text-white/30">{section.topics.length} tópicos</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-medium text-white/30 hidden sm:inline">
                      {isOpen ? 'Recolher' : 'Expandir'}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-white/30 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 border-t border-white/5 space-y-3">
                        {section.topics.map((topic, topicIndex) => {
                          const isSubOpen = subsubtemasAbertos.includes(topic.id)

                          return (
                            <motion.div
                              key={topic.id}
                              className="border border-white/5 rounded-lg overflow-hidden hover:border-white/10 transition-all"
                              initial={{ opacity: 0, x: -30 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.3, delay: topicIndex * 0.07 }}
                            >
                              <button
                                onClick={() => toggleSubsubtema(topic.id)}
                                className="w-full flex items-center justify-between gap-4 p-3 hover:bg-white/5 transition-colors"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-lg">🧩</span>
                                  <span className="font-medium text-white/80 text-sm">
                                    {topic.title}
                                  </span>
                                  <span className="text-xs text-white/30">{topic.aulas.length} aulas</span>
                                </div>
                                <ChevronDown
                                  size={16}
                                  className={`text-white/30 transition-transform duration-300 ${isSubOpen ? 'rotate-180' : ''}`}
                                />
                              </button>

                              <AnimatePresence>
                                {isSubOpen && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                                    className="overflow-hidden"
                                  >
                                    <div className="p-3 border-t border-white/5 overflow-x-auto">
                                      {topic.aulas.length === 0 ? (
                                        <p className="text-white/40 text-sm p-4 text-center">
                                          Nenhuma aula cadastrada para este tópico ainda.
                                        </p>
                                      ) : (
                                        <table className="w-full text-xs border-collapse">
                                          <thead>
                                            <tr className="bg-white/5">
                                              <th className="px-2 py-1.5 text-left font-semibold text-white/50 w-[22%]">Aula</th>
                                              <th className="px-2 py-1.5 text-left font-semibold text-white/50 w-[28%]">O que estudar</th>
                                              <th className="px-2 py-1.5 text-left font-semibold text-white/50 w-[28%]">Aplicação na Tese</th>
                                              <th className="px-2 py-1.5 text-left font-semibold text-white/50 w-[22%]">Projeto</th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {topic.aulas.map((aula, idx) => (
                                              <tr
                                                key={idx}
                                                className={`border-b border-white/5 hover:bg-white/5 transition-colors ${idx % 2 === 0 ? 'bg-white/5' : ''}`}
                                              >
                                                {/* ✅ APENAS O LINK NO NOME DA AULA (BOTÃO "IR" ELIMINADO) */}
                                                <td className="px-2 py-1.5 font-medium align-top">
                                                  <Link
                                                    href={`/aula/${aula.slug}`}
                                                    className="text-white/70 underline underline-offset-2 decoration-[#8b7355]/50 hover:text-white transition-colors"
                                                  >
                                                    {aula.nome}
                                                  </Link>
                                                </td>
                                                <td className="px-2 py-1.5 text-white/40 align-top">{aula.estudo}</td>
                                                <td className="px-2 py-1.5 text-white/40 align-top">{aula.tese}</td>
                                                <td className="px-2 py-1.5 text-white/40 align-top">{aula.projeto}</td>
                                              </tr>
                                            ))}
                                          </tbody>
                                        </table>
                                      )}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </motion.div>
                          )
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>

        {/* ─── RODAPÉ ─── */}
        <div className="mt-8 text-center pb-4">
          <p className="text-xs text-white/20">💡 Clique no nome de uma aula para abri-la</p>
        </div>
      </div>
    </div>
  )
}