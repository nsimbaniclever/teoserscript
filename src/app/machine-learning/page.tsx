// src/app/machine-learning/page.tsx
'use client'
import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ChevronDown } from 'lucide-react'
import { parts } from '@/content/doctorate'

// ─── ESTILO ML ───
const PAPEL: React.CSSProperties = {
  backgroundColor: '#0a0515',
  minHeight: '100vh',
  position: 'relative',
}

const COR = '#a78bfa'

// ─── COMPONENTE NEURAL BACKGROUND ───
function NeuralBackground({ color = '#a78bfa' }: { color?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight

    const resizeCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width
      canvas.height = height
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // ─── NÓS ───
    const nodes: { x: number; y: number; vx: number; vy: number; radius: number; phase: number }[] = []
    const numNodes = 120
    for (let i = 0; i < numNodes; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        radius: 1.5 + Math.random() * 4,
        phase: Math.random() * Math.PI * 2,
      })
    }

    let animationId: number
    let time = 0

    const draw = () => {
      time += 0.01
      ctx.clearRect(0, 0, width, height)

      // ─── CONEXÕES ENTRE NÓS PRÓXIMOS ───
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 150) {
            const alpha = (1 - dist / 150) * 0.15
            ctx.strokeStyle = `${color}${Math.floor(alpha * 255).toString(16).padStart(2, '0')}`
            ctx.lineWidth = 0.5
            ctx.beginPath()
            ctx.moveTo(nodes[i].x, nodes[i].y)
            ctx.lineTo(nodes[j].x, nodes[j].y)
            ctx.stroke()
          }
        }
      }

      // ─── NÓS ───
      for (const node of nodes) {
        node.x += node.vx
        node.y += node.vy
        if (node.x < 0 || node.x > width) node.vx *= -1
        if (node.y < 0 || node.y > height) node.vy *= -1

        const pulse = 1 + Math.sin(time * 2 + node.phase) * 0.4
        const alpha = 0.3 + Math.sin(time + node.phase) * 0.15

        ctx.beginPath()
        ctx.arc(node.x, node.y, node.radius * pulse, 0, Math.PI * 2)
        ctx.fillStyle = `${color}${Math.floor(alpha * 255).toString(16).padStart(2, '0')}`
        ctx.fill()

        ctx.beginPath()
        ctx.arc(node.x, node.y, node.radius * pulse * 2.5, 0, Math.PI * 2)
        ctx.fillStyle = `${color}05`
        ctx.fill()
      }

      animationId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [color])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.6 }}
    />
  )
}

// ─── SÍMBOLOS FLUTUANTES ───
const SYMBOLS = ['🧠', '⚡', '📊', '🔮', '🤖', '📈', '∇', 'Σ', 'θ', 'λ', '∂', 'ƒ']

type Simbolo = {
  symbol: string
  x: number
  y: number
  size: number
  delay: number
}

export default function MachineLearningPage() {
  // ─── HOOKS PRIMEIRO ───
  const [subtemasAbertos, setSubtemasAbertos] = useState<string[]>([])
  const [subsubtemasAbertos, setSubsubtemasAbertos] = useState<string[]>([])
  const [simbolos, setSimbolos] = useState<Simbolo[]>([])

  useEffect(() => {
    const items: Simbolo[] = SYMBOLS.map(symbol => ({
      symbol,
      x: 5 + Math.random() * 90,
      y: 5 + Math.random() * 90,
      size: 24 + Math.random() * 40,
      delay: Math.random() * 6,
    }))
    setSimbolos(items)
  }, [])

  const part = parts.find(p => p.id === 'ml')

  // ─── GUARD DEPOIS DOS HOOKS ───
  if (!part) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0515]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white/80">Tema não encontrado</h1>
          <p className="text-white/40 mt-2">O tema "ml" não existe no doctorate.ts</p>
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
    <div className="min-h-screen relative overflow-hidden" style={PAPEL}>
      {/* ─── FUNDO NEURAL ─── */}
      <NeuralBackground color={COR} />

      {/* ─── GRADIENTES ─── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0" style={{
          background: `
            radial-gradient(circle at 20% 30%, rgba(167, 139, 250, 0.08) 0%, transparent 50%),
            radial-gradient(circle at 80% 70%, rgba(167, 139, 250, 0.06) 0%, transparent 40%),
            radial-gradient(circle at 50% 50%, rgba(167, 139, 250, 0.04) 0%, transparent 60%)
          `
        }} />
      </div>

      {/* ─── SÍMBOLOS FLUTUANTES ─── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {simbolos.map((item, index) => (
          <motion.span
            key={index}
            className="absolute font-bold select-none"
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              fontSize: item.size,
              color: COR,
              opacity: 0.04,
              textShadow: '0 0 40px rgba(167, 139, 250, 0.15)',
            }}
            animate={{
              y: [0, -60 - Math.random() * 60, 0],
              x: [0, (Math.random() - 0.5) * 80, 0],
              rotate: [0, 360, 0],
              opacity: [0.04, 0.15, 0.04],
            }}
            transition={{
              duration: 8 + item.delay,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: item.delay,
            }}
          >
            {item.symbol}
          </motion.span>
        ))}
      </div>

      {/* ─── CONTEÚDO ─── */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-6 py-6">
        {/* ─── TOPO: Voltar + Logo ─── */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-full bg-[#a78bfa] text-[#0a0515] hover:bg-[#8b5cf6] hover:text-white hover:-translate-y-0.5 transition-all shadow-md hover:shadow-[#a78bfa]/30"
          >
            <ArrowLeft size={16} /> Voltar
          </Link>
          <div className="hidden md:flex items-center gap-2 pb-1 border-b-2 border-white/10">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shadow-lg" style={{ background: COR }}>
              <span className="text-base font-black text-[#0a0515]">T</span>
            </div>
            <div>
              <span className="font-bold text-[#c4b5fd] text-sm tracking-tight flex items-center gap-1">
                TeoScript <span className="text-[#fbbf24]">Labs</span>
              </span>
              <span className="block text-[8px] font-medium text-[#c4b5fd]/60 tracking-[0.25em] uppercase leading-none">
                Doctorate · Machine Learning
              </span>
            </div>
          </div>
        </div>

        {/* ─── CABEÇALHO ─── */}
        <motion.div
          className="bg-[#150a2e]/90 backdrop-blur-sm rounded-2xl border border-[#a78bfa]/20 shadow-lg shadow-[#a78bfa]/10 overflow-hidden mb-8"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="h-1 w-full" style={{ background: 'linear-gradient(to right, #a78bfa, #c4b5fd, #8b5cf6, #a78bfa)' }} />
          <div className="px-6 md:px-12 py-8 md:py-10 text-center relative">
            <div className="flex items-center justify-center gap-3 mb-2">
              <motion.span
                className="text-5xl md:text-6xl"
                animate={{
                  scale: [1, 1.15, 1],
                  rotate: [0, 8, -8, 0],
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                🧠
              </motion.span>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight" style={{ color: COR }}>
                Machine Learning
              </h1>
            </div>
            <div className="w-16 h-1 mx-auto rounded-full mb-3" style={{ background: COR }} />
            <p className="text-sm md:text-base text-[#c4b5fd]/60 max-w-2xl mx-auto">
              Do perceptron ao deep learning — modelos, gradientes e redes neurais
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-6 text-xs">
              <span className="px-4 py-1.5 bg-[#a78bfa]/10 rounded-full border border-[#a78bfa]/30 text-[#c4b5fd]">
                📚 {part.sections.length} temas
              </span>
              <span className="px-4 py-1.5 bg-[#a78bfa]/10 rounded-full border border-[#a78bfa]/30 text-[#c4b5fd]">
                📖 {totalTopicos} tópicos
              </span>
              <span className="px-4 py-1.5 bg-[#a78bfa]/10 rounded-full border border-[#a78bfa]/30 text-[#c4b5fd]">
                🎯 {totalAulas} aulas
              </span>
            </div>
          </div>
        </motion.div>

        {/* ─── SEÇÕES ─── */}
        <div className="space-y-4">
          {part.sections.map((section, sectionIndex) => {
            const isOpen = subtemasAbertos.includes(section.id)
            return (
              <motion.div
                key={section.id}
                className="bg-[#150a2e]/90 backdrop-blur-sm rounded-xl border border-[#a78bfa]/10 overflow-hidden hover:border-[#a78bfa]/30 transition-all"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: sectionIndex * 0.06 }}
              >
                <button
                  onClick={() => toggleSubtema(section.id)}
                  className="w-full flex items-center justify-between gap-4 p-5 hover:bg-[#a78bfa]/5 transition-colors"
                  style={{ borderLeft: isOpen ? `4px solid ${COR}` : '4px solid transparent' }}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <span className="text-2xl">🧠</span>
                    <div className="text-left flex-1 min-w-0">
                      <h3 className="text-base md:text-lg font-semibold" style={{ color: COR }}>
                        {section.title}
                      </h3>
                      <span className="text-xs text-[#c4b5fd]/40">{section.topics.length} tópicos</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-medium text-[#c4b5fd]/40 hidden sm:inline">
                      {isOpen ? 'Recolher' : 'Expandir'}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-[#c4b5fd]/40 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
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
                      <div className="p-4 md:p-6 border-t border-[#a78bfa]/10 space-y-3 bg-[#0a0515]/60">
                        {section.topics.map((topic, topicIndex) => {
                          const isSubOpen = subsubtemasAbertos.includes(topic.id)
                          return (
                            <motion.div
                              key={topic.id}
                              className="border border-[#a78bfa]/10 rounded-lg overflow-hidden hover:border-[#a78bfa]/30 transition-all bg-[#0a0515]/60"
                              initial={{ opacity: 0, x: -30 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.3, delay: topicIndex * 0.07 }}
                            >
                              <button
                                onClick={() => toggleSubsubtema(topic.id)}
                                className="w-full flex items-center justify-between gap-4 p-4 hover:bg-[#a78bfa]/5 transition-colors"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="text-xl">⚡</span>
                                  <span className="font-medium text-[#c4b5fd] text-sm">
                                    {topic.title}
                                  </span>
                                  <span className="text-xs text-[#c4b5fd]/40">{topic.aulas.length} aulas</span>
                                </div>
                                <ChevronDown
                                  size={16}
                                  className={`text-[#c4b5fd]/40 transition-transform duration-300 ${isSubOpen ? 'rotate-180' : ''}`}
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
                                    <div className="p-4 border-t border-[#a78bfa]/10 overflow-x-auto bg-[#0a0515]/60">
                                      {topic.aulas.length === 0 ? (
                                        <p className="text-[#c4b5fd]/40 text-sm p-4 text-center">
                                          Nenhuma aula cadastrada para este tópico ainda.
                                        </p>
                                      ) : (
                                        <table className="w-full text-sm border-collapse">
                                          <thead>
                                            <tr style={{ background: `${COR}15` }}>
                                              <th className="px-3 py-2 text-left font-semibold text-[#c4b5fd] w-[20%] text-xs">Aula</th>
                                              <th className="px-3 py-2 text-left font-semibold text-[#c4b5fd] w-[28%] text-xs">O que estudar</th>
                                              <th className="px-3 py-2 text-left font-semibold text-[#c4b5fd] w-[28%] text-xs">Aplicação na Tese</th>
                                              <th className="px-3 py-2 text-left font-semibold text-[#c4b5fd] w-[24%] text-xs">Projeto Sugerido</th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {topic.aulas.map((aula, idx) => (
                                              <tr
                                                key={idx}
                                                className={`border-b border-[#a78bfa]/5 hover:bg-[#a78bfa]/5 transition-colors ${
                                                  idx % 2 === 0 ? 'bg-[#a78bfa]/5' : 'bg-transparent'
                                                }`}
                                              >
                                                <td className="px-3 py-2 font-medium text-[#c4b5fd] align-top">
                                                  <Link
                                                    href={`/aula/${aula.slug}`}
                                                    className="text-xs font-medium underline underline-offset-2 decoration-[#a78bfa]/50 hover:text-white transition-colors"
                                                  >
                                                    {aula.nome}
                                                  </Link>
                                                </td>
                                                <td className="px-3 py-2 text-[#c4b5fd]/60 align-top text-xs">{aula.estudo}</td>
                                                <td className="px-3 py-2 text-[#c4b5fd]/60 align-top text-xs">{aula.tese}</td>
                                                <td className="px-3 py-2 text-[#c4b5fd]/60 align-top text-xs">{aula.projeto}</td>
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
          <p className="text-xs text-[#c4b5fd]/30">💡 Clique no nome de uma aula para abri-la</p>
        </div>
      </div>
    </div>
  )
}