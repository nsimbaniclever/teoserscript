'use client'

import { useState } from 'react'

interface ExercicioProps {
  id: string
  pergunta: string
  respostaOficial: string
  nivel?: 'basica' | 'media' | 'avancada'
}

export default function Exercicio({ id, pergunta, respostaOficial, nivel = 'basica' }: ExercicioProps) {
  const [respostaUsuario, setRespostaUsuario] = useState('')
  const [feedback, setFeedback] = useState<'correto' | 'incorreto' | null>(null)
  const [mostrarResposta, setMostrarResposta] = useState(false)

  // Converte <br> em quebras de linha para o texto final
  const respostaFormatada = respostaOficial.replace(/<br\s*\/?>/gi, '\n')

  const coresNivel = {
    basica: 'bg-green-500/20 text-green-400 border-green-500/30',
    media: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    avancada: 'bg-red-500/20 text-red-400 border-red-500/30',
  }
  const iconesNivel = {
    basica: '🟢',
    media: '🟡',
    avancada: '🔴',
  }

  const verificar = () => {
    const limpar = (texto: string) => texto.trim().replace(/\s+/g, ' ').replace(/;+$/, '').toLowerCase()
    if (limpar(respostaUsuario) === limpar(respostaFormatada)) setFeedback('correto')
    else setFeedback('incorreto')
  }

  return (
    <div className="my-6 border border-white/10 rounded-xl bg-[#0a0f1e]/50 p-4 shadow-sm">
      <div className="flex items-start gap-3 mb-3">
        <span className={`px-2 py-0.5 text-xs font-bold rounded-full border ${coresNivel[nivel]}`}>
          {iconesNivel[nivel]} Nível
        </span>
        <p className="text-white/80 font-medium text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: pergunta }} />
      </div>

      <textarea
        value={respostaUsuario}
        onChange={(e) => {
          setRespostaUsuario(e.target.value)
          setFeedback(null)
        }}
        placeholder="Digite o código SQL aqui..."
        className="w-full h-24 p-3 bg-[#050810] border border-white/10 rounded-lg text-sm text-green-400 font-mono focus:outline-none focus:border-[#00ff41]/50 transition-colors resize-y"
        spellCheck={false}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
        <div className="flex items-center gap-3">
          <button
            onClick={verificar}
            className="px-4 py-1.5 bg-[#00ff41]/10 text-[#00ff41] border border-[#00ff41]/30 rounded-lg text-xs font-bold hover:bg-[#00ff41]/20 transition-colors"
          >
            Verificar Resposta
          </button>
          
          {feedback === 'correto' && (
            <span className="text-green-400 text-xs font-bold flex items-center gap-1">✅ Resposta Correta!</span>
          )}
          {feedback === 'incorreto' && (
            <span className="text-red-400 text-xs font-bold flex items-center gap-1">❌ Quase! Tente novamente.</span>
          )}
        </div>

        <button
          onClick={() => setMostrarResposta(!mostrarResposta)}
          className="text-xs text-white/40 hover:text-white/80 transition-colors underline underline-offset-4"
        >
          {mostrarResposta ? 'Ocultar Resposta' : 'Ver Resposta Oficial'}
        </button>
      </div>

      {mostrarResposta && (
        <div className="mt-4 p-3 bg-[#00ff41]/5 border border-[#00ff41]/20 rounded-lg">
          <p className="text-xs font-bold text-[#00ff41]/80 mb-2">Resposta Oficial:</p>
          <pre className="text-sm font-mono text-white/90 bg-[#050810] p-3 rounded border border-white/5 overflow-x-auto">
            <code>{respostaFormatada}</code>
          </pre>
        </div>
      )}
    </div>
  )
}