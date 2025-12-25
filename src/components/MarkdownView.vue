<template>
  <div class="markdown" v-html="html" />
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { loadMarkdown } from '@/utils/markdown'

const props = defineProps({
  src: { type: String, required: true }
})

const html = ref('加载中...')

/**
 * 清理不想展示的“HTML 头部示例”代码块：
 * - 只删掉 <pre> / <code> 里的内容包含 <meta / <title / viewport 的代码块
 * - 不影响普通 markdown，比如你这篇《写给未来的自己》
 */
function sanitizeHtml(raw) {
  if (!raw) return ''

  try {
    const parser = new DOMParser()
    const doc = parser.parseFromString(raw, 'text/html')

    const blocks = Array.from(doc.querySelectorAll('pre, pre code'))

    blocks.forEach((node) => {
      // 取代码块实际文本
      const text = (node.textContent || '').trim()

      const looksLikeHeadSnippet =
        /<meta\s/i.test(text) ||
        /<title/i.test(text) ||
        /name=["']viewport["']/i.test(text)

      if (looksLikeHeadSnippet) {
        // 删除整个 <pre> 块
        const pre = node.tagName.toLowerCase() === 'pre' ? node : node.closest('pre')
        if (pre && pre.parentNode) {
          pre.parentNode.removeChild(pre)
        }
      }
    })

    return doc.body.innerHTML
  } catch (err) {
    console.error('sanitizeHtml failed:', err)
    return raw
  }
}

async function fetchMd() {
  try {
    const rawHtml = await loadMarkdown(props.src) // 原始 markdown 渲染后的 HTML
    html.value = sanitizeHtml(rawHtml)
  } catch (e) {
    console.error(e)
    html.value = '内容加载失败'
  }
}

onMounted(fetchMd)
watch(() => props.src, fetchMd)
</script>
