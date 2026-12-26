export function markdownToHtml(markdown: string): string {
  const lines = markdown.split('\n')
  const html: string[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]

    // Fenced code block
    const fence = line.match(/^(\s*)```(\w*)\s*$/)
    if (fence) {
      const lang = fence[2]
      const content: string[] = []
      i++
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        content.push(lines[i])
        i++
      }
      i++ // skip closing fence
      html.push(
        `<pre><code${lang ? ` class="lang-${lang}"` : ''}>${escapeHtml(content.join('\n'))}</code></pre>`
      )
      continue
    }

    // Horizontal rule
    if (/^(\*\*\*|---|___)\s*$/.test(line)) {
      html.push('<hr />')
      i++
      continue
    }

    // Heading
    const h = line.match(/^(#{1,6})\s+(.*)$/)
    if (h) {
      html.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`)
      i++
      continue
    }

    // Blockquote
    if (/^>\s/.test(line)) {
      const bq: string[] = []
      while (i < lines.length && /^>\s/.test(lines[i])) {
        bq.push(lines[i].replace(/^>\s?/, ''))
        i++
      }
      html.push(`<blockquote>${markdownToHtml(bq.join('\n'))}</blockquote>`)
      continue
    }

    // Table
    if (/^\s*\|/.test(line)) {
      const rows: string[] = []
      while (i < lines.length && /^\s*\|/.test(lines[i])) {
        rows.push(lines[i])
        i++
      }
      html.push(renderTable(rows))
      continue
    }

    // List
    const list = line.match(/^([*+-]|\d+\.)\s+(.*)$/)
    if (list) {
      const items: string[] = []
      const ordered = /^\d+\./.test(list[1])
      const tag = ordered ? 'ol' : 'ul'
      while (i < lines.length && /^([*+-]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^([*+-]|\d+\.)\s+/, ''))
        i++
      }
      html.push(`<${tag}>${items.map((it) => `<li>${inline(it)}</li>`).join('')}</${tag}>`)
      continue
    }

    // Paragraph
    if (line.trim() !== '') {
      const paras: string[] = []
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !/^(#{1,6}\s|>\s|[*+-]|\d+\.\s|```|---|___|\s*\|)/.test(lines[i])
      ) {
        paras.push(lines[i])
        i++
      }
      html.push(`<p>${inline(paras.join(' '))}</p>`)
      continue
    }

    i++ // blank line
  }
  return html.join('\n')
}

function inline(text: string): string {
  let out = escapeHtml(text)
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>')
  out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  out = out.replace(/__([^_]+)__/g, '<strong>$1</strong>')
  out = out.replace(/\*(.+?)\*/g, '<em>$1</em>')
  out = out.replace(/~~(.+?)~~/g, '<del>$1</del>')
  out = out.replace(
    /!\[([^\]]*)\]\(([^)]+)\)/g,
    '<img src="$2" alt="$1" style="max-width:100%;height:auto;display:block;margin:1rem 0;" />'
  )
  out = out.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  )
  return out
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return map[c] ?? c
  })
}

function renderTable(rows: string[]): string {
  const html: string[] = ['<table>']
  rows.forEach((row, idx) => {
    const raw = row.split('|')
    const cells = raw.slice(1, raw.length - 1).map((c) => c.trim())
    const isSeparator = /^[\s|:-]+$/.test(row)
    if (isSeparator) return
    const wrap = idx === 0 ? 'th' : 'td'
    html.push(`<tr>${cells.map((c) => `<${wrap}>${inline(c)}</${wrap}>`).join('')}</tr>`)
  })
  html.push('</table>')
  return html.join('\n')
}
