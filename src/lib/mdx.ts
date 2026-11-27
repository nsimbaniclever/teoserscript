// src/lib/mdx.ts
'use server'

import fs from 'fs/promises'
import path from 'path'
import katex from 'katex'

export interface MdxContent {
  content: string
  frontmatter: Record<string, any>
  references: Array<{
    author: string
    title: string
    year: number
    journal?: string
    publisher?: string
    edition?: string
    doi?: string
    url?: string
  }>
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath)
    return true
  } catch {
    return false
  }
}

async function findMdxFile(slug: string): Promise<string | null> {
  const cleanSlug = slug.replace(/\.mdx?$/i, '').replace(/^\/+|\/+$/g, '')
  const possiblePaths = [
    path.join(process.cwd(), 'src/content/parts', `${cleanSlug}.mdx`),
    path.join(process.cwd(), 'src/content/parts', `${cleanSlug}.md`),
    path.join(process.cwd(), 'src/content/aulas', `${cleanSlug}.mdx`),
    path.join(process.cwd(), 'src/content/aulas', `${cleanSlug}.md`),
  ]
  for (const filePath of possiblePaths) {
    if (await fileExists(filePath)) return filePath
  }
  return null
}

function parseFrontmatter(content: string): { frontmatter: Record<string, any>; body: string } {
  const frontmatter: Record<string, any> = {}
  let body = content
  const match = content.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/)

  if (match) {
    const frontmatterText = match[1]
    body = match[2]
    const lines = frontmatterText.split('\n')
    let i = 0

    while (i < lines.length) {
      const line = lines[i]
      const trimmed = line.trim()
      if (!trimmed) { i++; continue }

      const colonIndex = line.indexOf(':')
      if (colonIndex > 0 && !line.startsWith('  ')) {
        const key = line.slice(0, colonIndex).trim()
        let value = line.slice(colonIndex + 1).trim()

        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1)
        }

        if (key === 'references' && value === '') {
          const refs: any[] = []
          i++
          let currentRef: Record<string, any> = {}

          while (i < lines.length) {
            const nextLine = lines[i]
            const nextTrimmed = nextLine.trim()

            if (!nextLine.startsWith('  ') && !nextLine.startsWith('\t') && nextTrimmed && !nextTrimmed.startsWith('-')) break

            if (nextTrimmed.startsWith('-')) {
              if (Object.keys(currentRef).length > 0) refs.push(currentRef)
              currentRef = {}
              const firstField = nextTrimmed.slice(1).trim()
              if (firstField.includes(':')) {
                const idx = firstField.indexOf(':')
                const k = firstField.slice(0, idx).trim()
                const v = firstField.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
                if (k && v) currentRef[k] = k === 'year' ? parseInt(v) || v : v
              }
            } else if (nextTrimmed.includes(':')) {
              const idx = nextTrimmed.indexOf(':')
              const k = nextTrimmed.slice(0, idx).trim()
              const v = nextTrimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
              if (k && v && Object.keys(currentRef).length > 0) currentRef[k] = k === 'year' ? parseInt(v) || v : v
            }
            i++
          }
          if (Object.keys(currentRef).length > 0) refs.push(currentRef)
          frontmatter[key] = refs
          continue
        }

        if (value === '' && (key === 'tags' || key === 'keywords' || key === 'authors')) {
          const arr: string[] = []
          i++
          while (i < lines.length) {
            const nextLine = lines[i]
            const nextTrimmed = nextLine.trim()
            if (!nextLine.startsWith('  ') && !nextLine.startsWith('\t') && nextTrimmed) break
            if (nextTrimmed.startsWith('-')) {
              const item = nextTrimmed.slice(1).trim().replace(/^["']|["']$/g, '')
              if (item) arr.push(item)
            }
            i++
          }
          frontmatter[key] = arr
          continue
        }
        frontmatter[key] = value
        i++
      } else {
        i++
      }
    }
  }
  return { frontmatter, body }
}

function extractReferencesFromBody(body: string): { references: any[]; cleanedBody: string } {
  const references: any[] = []
  let cleanedBody = body
  const refsRegex = /^##\s*Referências?(?:\s*Bibliográficas?)?\s*\n([\s\S]*?)(?=\n##\s|$)/im
  const match = body.match(refsRegex)

  if (match) {
    const refsText = match[1]
    cleanedBody = body.replace(match[0], '')
    const blocks = refsText.split(/\n\s*\n/)

    for (const block of blocks) {
      const trimmedBlock = block.trim()
      if (!trimmedBlock) continue
      const cleanText = trimmedBlock.replace(/\n/g, ' ').replace(/\s+/g, ' ')
      const currentRef: any = { _raw: cleanText }

      const yearMatch = cleanText.match(/\b(19|20)\d{2}\b/)
      if (yearMatch) currentRef.year = parseInt(yearMatch[0])

      const authorMatch = cleanText.match(/^([^.]+)\./)
      if (authorMatch) currentRef.author = authorMatch[1].trim()

      references.push(currentRef)
    }
  }
  return { references, cleanedBody }
}

function processLatex(text: string): string {
  let result = text.replace(/\$\$([\s\S]*?)\$\$/g, (_: string, formula: string) => {
    try { return katex.renderToString(formula.trim(), { displayMode: true, throwOnError: false, trust: true }) } catch { return `[Erro: ${formula}]` }
  })
  result = result.replace(/\$(.*?)\$/g, (_: string, formula: string) => {
    try { return katex.renderToString(formula.trim(), { displayMode: false, throwOnError: false, trust: true }) } catch { return `[Erro: ${formula}]` }
  })
  return result
}

function markdownToHtml(text: string): string {
  let html = text
  // Agora o Exercicio é uma tag React, então NÃO substituímos mais aqui!
  
  html = html.replace(/```(\w*)[ \t]*\r?\n([\s\S]*?)```/g, (_: string, lang: string, code: string) => {
    const preservedCode = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    if (lang === 'mermaid') return `<div class="mermaid-block" data-mermaid="${encodeURIComponent(code.trim())}"><pre class="mermaid-source"><code>${preservedCode}</code></pre></div>`
    if (lang === 'text') return `<pre class="code-block text-block"><code>${preservedCode}</code></pre>`
    return `<pre class="code-block language-${lang}"><code>${preservedCode}</code></pre>`
  })

  html = processLatex(html)

  html = html.replace(/^>>>\s+(.*$)/gim, (_: string, content: string) => `<blockquote class="quote-level-3"><p>${content}</p></blockquote>`)
  html = html.replace(/^>>\s+(.*$)/gim, (_: string, content: string) => `<blockquote class="quote-level-2"><p>${content}</p></blockquote>`)
  html = html.replace(/^>\s+(.*$)/gim, (_: string, content: string) => `<blockquote class="quote-level-1"><p>${content}</p></blockquote>`)

  html = html.replace(/^#### (.*$)/gim, (_: string, content: string) => `<h4>${content}</h4>`)
  html = html.replace(/^### (.*$)/gim, (_: string, content: string) => `<h3>${content}</h3>`)
  html = html.replace(/^## (.*$)/gim, (_: string, content: string) => `<h2>${content}</h2>`)
  html = html.replace(/^# (.*$)/gim, (_: string, content: string) => `<h1>${content}</h1>`)

  html = html.replace(/\*\*\*(.*?)\*\*\*/g, (_: string, content: string) => `<strong><em>${content}</em></strong>`)
  html = html.replace(/___(.*?)___/g, (_: string, content: string) => `<strong><em>${content}</em></strong>`)
  html = html.replace(/\*\*(.*?)\*\*/g, (_: string, content: string) => `<strong>${content}</strong>`)
  html = html.replace(/__(.*?)__/g, (_: string, content: string) => `<strong>${content}</strong>`)
  html = html.replace(/(?<!\*)\*(?!\*)([^*\n]+?)(?<!\*)\*(?!\*)/g, (_: string, content: string) => `<em>${content}</em>`)
  html = html.replace(/(?<![\w_])_([^_\n]+?)_(?![\w_])/g, (_: string, content: string) => `<em>${content}</em>`)

  html = html.replace(/`([^`\n]+)`/g, (_: string, content: string) => `<code>${content}</code>`)
  html = html.replace(/^[\s]*[-+*]\s+(.*$)/gim, (_: string, content: string) => `<li data-list="ul">${content}</li>`)
  html = html.replace(/^[\s]*\d+\.\s+(.*$)/gim, (_: string, content: string) => `<li data-list="ol">${content}</li>`)
  html = html.replace(/^---$/gim, '<hr>')

  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_: string, text: string, url: string) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`)
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_: string, alt: string, src: string) => `<img src="${src}" alt="${alt}">`)

  const tableRegex = /\|(.+)\|\s*\n\|([\-|]+)\|\s*\n((?:\|.+?\|\s*\n)+)/g
  html = html.replace(tableRegex, (match: string, header: string, separator: string, rows: string) => {
    const headers = header.split('|').map((h: string) => h.trim()).filter((h: string) => h !== '')
    const cells = rows.split('\n').filter((row: string) => row.trim() !== '').map((row: string) => row.split('|').map((c: string) => c.trim()).filter((c: string) => c !== ''))
    let tableHtml = '<table class="w-full"><thead><tr>'
    for (const h of headers) tableHtml += `<th>${h}</th>`
    tableHtml += '</tr></thead><tbody>'
    for (const row of cells) {
      tableHtml += '<tr>'
      for (const cell of row) tableHtml += `<td>${cell}</td>`
      tableHtml += '</tr>'
    }
    tableHtml += '</tbody></table>'
    return tableHtml
  })

  const lines = html.split('\n')
  const result: string[] = []
  let inList = false, listType = '', inBlockquote = false, blockquoteContent: string[] = [], paragraphBuffer: string[] = [], inCodeBlock = false, inMermaidBlock = false

  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
      const text = paragraphBuffer.join(' ')
      if (text.trim()) result.push(`<p>${text.trim()}</p>`)
      paragraphBuffer = []
    }
  }
  const flushBlockquote = () => {
    if (blockquoteContent.length > 0) {
      const content = blockquoteContent.join(' ')
      const cleanContent = content.replace(/<\/?p>/g, '').trim()
      if (cleanContent) result.push(`<blockquote><p>${cleanContent}</p></blockquote>`)
      blockquoteContent = []
      inBlockquote = false
    }
  }

  for (const line of lines) {
    const trimmedLine = line.trim()

    if (trimmedLine.startsWith('<div class="mermaid-block"')) {
      inMermaidBlock = true
      flushParagraph(); flushBlockquote()
      if (inList) { result.push(`</${listType}>`); inList = false }
      result.push(trimmedLine)
      if (trimmedLine.includes('</div>')) inMermaidBlock = false
      continue
    }

    if (inMermaidBlock) {
      result.push(line)
      if (trimmedLine.includes('</div>')) inMermaidBlock = false
      continue
    }

    if (trimmedLine.startsWith('<pre')) {
      inCodeBlock = true
      flushParagraph(); flushBlockquote()
      if (inList) { result.push(`</${listType}>`); inList = false }
      result.push(trimmedLine)
      if (trimmedLine.includes('</pre>')) inCodeBlock = false
      continue
    }

    if (inCodeBlock) {
      result.push(line)
      if (trimmedLine.includes('</pre>')) inCodeBlock = false
      continue
    }

    if (!trimmedLine) {
      flushParagraph(); flushBlockquote()
      if (inList) { result.push(`</${listType}>`); inList = false }
      continue
    }

    if (trimmedLine.startsWith('<blockquote')) {
      if (inBlockquote) {
        blockquoteContent.push(trimmedLine.replace(/<\/?blockquote[^>]*>/g, '').trim())
      } else {
        flushParagraph()
        if (inList) { result.push(`</${listType}>`); inList = false }
        inBlockquote = true
        const content = trimmedLine.replace(/<\/?blockquote[^>]*>/g, '').trim()
        if (content) blockquoteContent.push(content)
      }
      continue
    }

    if (trimmedLine.startsWith('<li')) {
      flushParagraph()
      const isOrdered = trimmedLine.includes('data-list="ol"')
      const novoTipo = isOrdered ? 'ol' : 'ul'
      if (inList && listType !== novoTipo) { result.push(`</${listType}>`); inList = false }
      if (!inList) { listType = novoTipo; result.push(`<${listType}>`); inList = true }
      const cleanLi = trimmedLine.replace(/\s*data-list="(ul|ol)"/, '')
      result.push(cleanLi)
      continue
    }

    if (trimmedLine.match(/^<h[1-6]>/) || trimmedLine.startsWith('<table') || trimmedLine === '<hr>') {
      flushParagraph(); flushBlockquote()
      if (inList) { result.push(`</${listType}>`); inList = false }
      result.push(trimmedLine)
      continue
    }

    if (inBlockquote) { blockquoteContent.push(trimmedLine); continue }
    if (inList) { if (!trimmedLine.startsWith('<li')) { result.push(`</${listType}>`); inList = false } else continue }
    paragraphBuffer.push(trimmedLine)
  }

  flushParagraph(); flushBlockquote()
  if (inList) result.push(`</${listType}>`)

  return result.join('\n')
}

export async function getMdxContent(slug: string): Promise<MdxContent | null> {
  try {
    const filePath = await findMdxFile(slug)
    if (!filePath) return null
    const source = await fs.readFile(filePath, 'utf-8')
    const { frontmatter, body } = parseFrontmatter(source)
    const { references: bodyReferences, cleanedBody } = extractReferencesFromBody(body)
    const allReferences = (frontmatter.references && frontmatter.references.length > 0) ? frontmatter.references : bodyReferences
    const htmlContent = markdownToHtml(cleanedBody)
    return {
      content: htmlContent,
      frontmatter: frontmatter,
      references: allReferences,
    }
  } catch (error) {
    return null
  }
}