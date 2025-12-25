import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({
  html: true,
  linkify: true,
  breaks: true
})

export async function loadMarkdown(path) {
  const res = await fetch(path)
  if (!res.ok) {
    throw new Error('Failed to load markdown: ' + path)
  }
  const text = await res.text()
  return md.render(text)
}
