import { useMemo } from 'react'

function formatMathText(math) {
  if (!math || typeof math !== 'string') return ''
  return math
    .replace(/[\\\/](?:text|mathrm|mathbf|mathit|textsf)\s*\{([^}]+)\}/g, '$1')
    .replace(/\\left([()[\]{}|])/g, '$1')
    .replace(/\\right([()[\]{}|])/g, '$1')
    .replace(/\\times/g, '×')
    .replace(/\\leq?/g, '≤')
    .replace(/\\geq?/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\approx/g, '≈')
    .replace(/\\infty/g, '∞')
    .replace(/\\cdot/g, '·')
    .replace(/\\(?:ldots|dots)/g, '…')
    .replace(/\\theta/g, 'θ')
    .replace(/\\Theta/g, 'Θ')
    .replace(/\\omega/g, 'ω')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\log/g, 'log')
    .replace(/\\ln/g, 'ln')
    .replace(/\\sum/g, '∑')
    .replace(/\\prod/g, '∏')
    .replace(/\\pm/g, '±')
    .replace(/\\(?:quad|qquad|,|;|!)/g, ' ')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/\^n/g, 'ⁿ')
    .replace(/_1/g, '₁')
    .replace(/_2/g, '₂')
    .replace(/_n/g, 'ₙ')
    .replace(/\\([{}])/g, '$1')
    .replace(/\\([a-zA-Z]+)/g, '$1')
    .trim()
}

function parseInline(text) {
  if (!text || typeof text !== 'string') return text

  const regex = /(\*\*\*.*?\*\*\*|\*\*.*?\*\*|`[^`]+`|\*[^*]+\*|\$\$(?!\s)[\s\S]+?(?<!\s)\$\$|\$(?!\s)[^\$]+?(?<!\s)\$|[\\\/](?:text|mathrm|mathbf|mathit|textsf)\s*\{[^}]+\})/g
  const parts = text.split(regex)

  return parts.map((part, index) => {
    if (part.startsWith('***') && part.endsWith('***') && part.length >= 6) {
      return (
        <strong key={index} className="font-bold italic text-slate-900">
          {part.slice(3, -3)}
        </strong>
      )
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={index} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 rounded-md bg-violet-50 text-violet-700 font-mono text-[12px] border border-violet-200"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    if (part.startsWith('$$') && part.endsWith('$$') && part.length >= 4) {
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-indigo-50/90 text-indigo-700 font-mono text-[12px] font-semibold border border-indigo-200/80 tracking-tight"
        >
          {formatMathText(part.slice(2, -2))}
        </code>
      )
    }
    if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-indigo-50/90 text-indigo-700 font-mono text-[12px] font-semibold border border-indigo-200/80 tracking-tight"
        >
          {formatMathText(part.slice(1, -1))}
        </code>
      )
    }
    const textMacroMatch = part.match(/^[\\\/](?:text|mathrm|mathbf|mathit|textsf)\s*\{([^}]+)\}$/)
    if (textMacroMatch) {
      return <span key={index}>{textMacroMatch[1]}</span>
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      return (
        <em key={index} className="italic text-slate-800">
          {part.slice(1, -1)}
        </em>
      )
    }
    return part
  })
}

export default function MarkdownRenderer({ content }) {
  const blocks = useMemo(() => {
    if (!content) return []

    const lines = content.split('\n')
    const result = []

    let i = 0
    while (i < lines.length) {
      const line = lines[i]
      const trimmed = line.trim()

      if (trimmed.startsWith('```')) {
        const lang = trimmed.slice(3).trim()
        const codeLines = []
        i++
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i])
          i++
        }
        result.push({
          type: 'code',
          lang,
          code: codeLines.join('\n'),
        })
        i++
        continue
      }

      if (trimmed === '$$') {
        const mathLines = []
        i++
        while (i < lines.length && lines[i].trim() !== '$$') {
          mathLines.push(lines[i].trim())
          i++
        }
        result.push({
          type: 'math-block',
          math: formatMathText(mathLines.join(' ')),
        })
        i++
        continue
      }

      if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length >= 4) {
        result.push({
          type: 'math-block',
          math: formatMathText(trimmed.slice(2, -2)),
        })
        i++
        continue
      }

      if (trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.length > 2) {
        const tableLines = []
        while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
          tableLines.push(lines[i].trim())
          i++
        }

        if (tableLines.length > 0) {
          const headerRow = tableLines[0]
            .split('|')
            .slice(1, -1)
            .map((c) => c.trim())

          const bodyRows = tableLines
            .slice(1)
            .filter((tl) => !/^\|[\s\-:]+(\|[\s\-:]+)*\|$/.test(tl))
            .map((tl) =>
              tl
                .split('|')
                .slice(1, -1)
                .map((c) => c.trim())
            )

          result.push({
            type: 'table',
            headers: headerRow,
            rows: bodyRows,
          })
          continue
        }
      }

      if (trimmed === '---' || trimmed === '***') {
        result.push({ type: 'hr' })
        i++
        continue
      }

      if (trimmed.startsWith('# ')) {
        result.push({ type: 'h1', text: trimmed.slice(2).trim() })
        i++
        continue
      }
      if (trimmed.startsWith('## ')) {
        result.push({ type: 'h2', text: trimmed.slice(3).trim() })
        i++
        continue
      }
      if (trimmed.startsWith('### ')) {
        result.push({ type: 'h3', text: trimmed.slice(4).trim() })
        i++
        continue
      }
      if (trimmed.startsWith('#### ')) {
        result.push({ type: 'h4', text: trimmed.slice(5).trim() })
        i++
        continue
      }

      if (trimmed.startsWith('> ')) {
        result.push({ type: 'blockquote', text: trimmed.slice(2).trim() })
        i++
        continue
      }

      const kvMatch = trimmed.match(/^(?:[\*\-]\s+)?\*\*(.*?)(?::\*\*|\*\*:\s*)\s*(.*)$/)
      if (kvMatch) {
        result.push({
          type: 'key-value',
          label: kvMatch[1].trim(),
          value: kvMatch[2].trim(),
        })
        i++
        continue
      }

      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        result.push({ type: 'bullet', text: trimmed.slice(2).trim() })
        i++
        continue
      }

      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/)
      if (numMatch) {
        result.push({
          type: 'numbered',
          number: numMatch[1],
          text: numMatch[2].trim(),
        })
        i++
        continue
      }

      if (!trimmed) {
        result.push({ type: 'blank' })
        i++
        continue
      }

      result.push({ type: 'paragraph', text: trimmed })
      i++
    }

    return result
  }, [content])

  if (!content) return null

  return (
    <div className="space-y-3 text-left">
      {blocks.map((block, idx) => {
        if (block.type === 'h1') {
          return (
            <div key={idx} className="pt-2 pb-3 border-b border-slate-200">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {parseInline(block.text)}
              </h1>
            </div>
          )
        }

        if (block.type === 'h2') {
          return (
            <div key={idx} className="mt-8 pt-5 border-t border-slate-100 first:mt-0 first:pt-0 first:border-0">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-violet-600" />
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                  {parseInline(block.text)}
                </h2>
              </div>
            </div>
          )
        }

        if (block.type === 'h3') {
          return (
            <h3 key={idx} className="text-sm sm:text-base font-bold text-slate-900 mt-4 mb-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
              <span>{parseInline(block.text)}</span>
            </h3>
          )
        }

        if (block.type === 'h4') {
          return (
            <h4 key={idx} className="text-xs sm:text-sm font-bold text-slate-800 mt-3 mb-1">
              {parseInline(block.text)}
            </h4>
          )
        }

        if (block.type === 'hr') {
          return <hr key={idx} className="my-5 border-slate-200/80" />
        }

        if (block.type === 'blockquote') {
          return (
            <div key={idx} className="my-3 p-4 rounded-2xl bg-violet-50/70 border-l-4 border-violet-500 text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
              {parseInline(block.text)}
            </div>
          )
        }

        if (block.type === 'math-block') {
          return (
            <div key={idx} className="my-3 py-2.5 px-4 rounded-2xl bg-indigo-50/60 border border-indigo-100/90 text-center">
              <span className="font-mono text-xs sm:text-sm font-bold text-indigo-900 tracking-wide">
                {block.math}
              </span>
            </div>
          )
        }

        if (block.type === 'code') {
          return (
            <div key={idx} className="my-3 rounded-2xl overflow-hidden border border-slate-800 bg-[#0F172A] shadow-xs">
              <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                <span>{block.lang || 'code'}</span>
              </div>
              <pre className="p-4 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                <code>{block.code}</code>
              </pre>
            </div>
          )
        }

        if (block.type === 'table') {
          return (
            <div key={idx} className="my-4 overflow-x-auto rounded-2xl border border-slate-200/90 shadow-2xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    {block.headers.map((h, hIdx) => (
                      <th key={hIdx} className="p-3 font-bold text-slate-900">
                        {parseInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/60 transition-colors">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="p-3 text-slate-700 leading-relaxed">
                          {parseInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }

        if (block.type === 'key-value') {
          return (
            <div key={idx} className="flex items-start gap-2.5 my-2 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100/90 text-xs sm:text-sm leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-600 shrink-0 mt-2" />
              <div className="flex-1">
                <span className="font-bold text-slate-900">{parseInline(block.label)}: </span>
                <span className="text-slate-700">{parseInline(block.value)}</span>
              </div>
            </div>
          )
        }

        if (block.type === 'bullet') {
          return (
            <div key={idx} className="flex items-start gap-2.5 my-1.5 text-xs sm:text-sm leading-relaxed text-slate-700">
              <span className="text-violet-500 font-bold shrink-0 mt-0.5">&bull;</span>
              <span className="flex-1">{parseInline(block.text)}</span>
            </div>
          )
        }

        if (block.type === 'numbered') {
          return (
            <div key={idx} className="flex items-start gap-2.5 my-1.5 text-xs sm:text-sm leading-relaxed text-slate-700">
              <span className="w-5 h-5 rounded-full bg-violet-100 text-violet-700 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                {block.number}
              </span>
              <span className="flex-1">{parseInline(block.text)}</span>
            </div>
          )
        }

        if (block.type === 'blank') {
          return <div key={idx} className="h-1.5" />
        }

        return (
          <p key={idx} className="my-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
            {parseInline(block.text)}
          </p>
        )
      })}
    </div>
  )
}
