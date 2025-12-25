<template>
  <div class="page blog-page">
    <!-- 左侧：检索 + 列表 -->
    <aside class="blog-sidebar">
      <div class="blog-sidebar-header">
        <h2 class="blog-title">博客</h2>
        <p class="blog-subtitle">记录一些技术想法和生活碎片。</p>
      </div>

      <!-- 检索区 -->
      <div class="blog-filters">
        <!-- 关键词搜索 -->
        <div class="filter-block">
          <label class="filter-label">搜索</label>
          <input
            v-model="keyword"
            type="text"
            class="filter-input"
            placeholder="搜索标题 / 摘要 / 作者..."
          />
        </div>

        <!-- Tag 筛选 -->
        <div v-if="allTags.length" class="filter-block">
          <label class="filter-label">标签</label>
          <div class="chips">
            <button
              class="chip"
              :class="{ active: selectedTag === '全部' }"
              @click="setTag('全部')"
            >
              全部
            </button>
            <button
              v-for="tag in allTags"
              :key="tag"
              class="chip"
              :class="{ active: selectedTag === tag }"
              @click="setTag(tag)"
            >
              {{ tag }}
            </button>
          </div>
        </div>

        <!-- 年份筛选 + 排序 -->
        <div class="filter-row">
          <div class="filter-block">
            <label class="filter-label">年份</label>
            <select v-model="selectedYear" class="filter-select">
              <option value="全部">全部</option>
              <option
                v-for="y in years"
                :key="y"
                :value="y"
              >
                {{ y }}
              </option>
            </select>
          </div>

          <div class="filter-block">
            <label class="filter-label">排序</label>
            <select v-model="sortBy" class="filter-select">
              <option value="newest">最新优先</option>
              <option value="oldest">最旧优先</option>
            </select>
          </div>
        </div>
      </div>

      <!-- 列表 -->
      <div class="blog-list-wrapper">
        <div class="list-header" v-if="filteredCount > 0">
          共 {{ filteredCount }} 篇 · 第 {{ page }} / {{ totalPages }} 页
        </div>

        <ul v-if="pagedPosts.length" class="blog-list">
          <li
            v-for="post in pagedPosts"
            :key="post.id"
            :class="['blog-item', { active: post.id === selectedId }]"
            @click="select(post.id)"
          >
            <div class="blog-item-header">
              <h3 class="blog-item-title">
                {{ post.title || '未命名文章' }}
              </h3>
              <span class="blog-item-date">
                {{ post.date || '未知日期' }}
              </span>
            </div>
            <p class="blog-item-meta">
              {{ post.author || '佚名' }}
            </p>
            <p class="blog-item-summary">
              {{ post.summary || '暂无摘要，点击右侧查看正文。' }}
            </p>
            <div v-if="post.tags" class="blog-item-tags">
              <span
                v-for="t in normalizeTags(post.tags)"
                :key="t"
                class="tag-chip"
              >
                {{ t }}
              </span>
            </div>
          </li>
        </ul>

        <div v-else class="state-text">
          暂无匹配结果，试试调整搜索或筛选条件。
        </div>

        <!-- 分页 -->
        <div v-if="totalPages > 1" class="pagination">
          <button
            class="page-btn"
            :disabled="page === 1"
            @click="prevPage"
          >
            上一页
          </button>
          <span class="page-info">
            {{ page }} / {{ totalPages }}
          </span>
          <button
            class="page-btn"
            :disabled="page === totalPages"
            @click="nextPage"
          >
            下一页
          </button>
        </div>
      </div>
    </aside>

    <!-- 右侧：文章详情 -->
    <main class="blog-main">
      <!-- 无文章 -->
      <div v-if="!currentPost" class="content-placeholder">
        从左侧选择或搜索一篇文章开始阅读。
      </div>

      <!-- 有选中时 -->
      <article v-else class="blog-article">
        <!-- 封面区域 -->
        <div
          v-if="currentPost.cover"
          class="blog-cover"
          :style="{ backgroundImage: `url(${currentPost.cover})` }"
        >
          <div class="blog-cover-mask"></div>
          <div class="blog-cover-text">
            <h1 class="blog-article-title">
              {{ currentPost.title || '未命名文章' }}
            </h1>
            <div class="blog-article-meta">
              <span>{{ currentPost.author || '佚名' }}</span>
              <span class="dot">·</span>
              <span>{{ currentPost.date || '未知日期' }}</span>
              <template v-if="currentTags.length">
                <span class="dot">·</span>
                <span>{{ currentTags.join(' / ') }}</span>
              </template>
            </div>
          </div>
        </div>

        <!-- 无封面 -->
        <header v-else class="blog-article-header">
          <h1 class="blog-article-title">
            {{ currentPost.title || '未命名文章' }}
          </h1>
          <div class="blog-article-meta">
            <span>{{ currentPost.author || '佚名' }}</span>
            <span class="dot">·</span>
            <span>{{ currentPost.date || '未知日期' }}</span>
            <template v-if="currentTags.length">
              <span class="dot">·</span>
              <span>{{ currentTags.join(' / ') }}</span>
            </template>
          </div>
        </header>

        <!-- 正文 -->
        <section class="blog-article-body">
          <MarkdownView
            v-if="currentPost.md"
            :src="currentPost.md"
            class="markdown-body"
          />
          <div v-else class="state-text">
            暂无正文内容。
          </div>
        </section>
      </article>
    </main>
  </div>
</template>

<script setup>
import { onMounted, ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MarkdownView from '@/components/MarkdownView.vue'

const route = useRoute()
const router = useRouter()

const posts = ref([])
const selectedId = ref(null)

const keyword = ref('')
const selectedTag = ref('全部')
const selectedYear = ref('全部')
const sortBy = ref('newest')

const page = ref(1)
const pageSize = 8

// 当前选中文章
const currentPost = computed(
  () => posts.value.find((p) => p.id === selectedId.value) || null
)

const currentTags = computed(() => {
  if (!currentPost.value || !currentPost.value.tags) return []
  return normalizeTags(currentPost.value.tags)
})

// 归一化 tags
function normalizeTags(tags) {
  if (!tags) return []
  if (Array.isArray(tags)) return tags.filter(Boolean)
  return String(tags)
    .split(/[，,;；\s]+/)
    .map((t) => t.trim())
    .filter(Boolean)
}

// 所有 tags 聚合
const allTags = computed(() => {
  const set = new Set()
  for (const p of posts.value) {
    for (const t of normalizeTags(p.tags)) {
      set.add(t)
    }
  }
  return Array.from(set).sort()
})

// 所有年份聚合
const years = computed(() => {
  const set = new Set()
  for (const p of posts.value) {
    if (!p.date) continue
    const y = String(p.date).slice(0, 4)
    if (/^\d{4}$/.test(y)) set.add(y)
  }
  return Array.from(set).sort().reverse()
})

// 排序 + 筛选
const filteredPosts = computed(() => {
  let list = [...posts.value]

  // 排序
  list.sort((a, b) => {
    const ad = new Date(a.date || 0).getTime()
    const bd = new Date(b.date || 0).getTime()
    return sortBy.value === 'newest' ? bd - ad : ad - bd
  })

  // 关键词
  const k = keyword.value.trim().toLowerCase()
  if (k) {
    list = list.filter((p) => {
      const text =
        (p.title || '') +
        ' ' +
        (p.summary || '') +
        ' ' +
        (p.author || '')
      return text.toLowerCase().includes(k)
    })
  }

  // 年份
  if (selectedYear.value !== '全部') {
    list = list.filter((p) => {
      const y = String(p.date || '').slice(0, 4)
      return y === selectedYear.value
    })
  }

  // Tag
  if (selectedTag.value !== '全部') {
    list = list.filter((p) =>
      normalizeTags(p.tags).includes(selectedTag.value)
    )
  }

  return list
})

// 分页
const filteredCount = computed(() => filteredPosts.value.length)
const totalPages = computed(() =>
  filteredCount.value === 0
    ? 1
    : Math.ceil(filteredCount.value / pageSize)
)

const pagedPosts = computed(() => {
  const start = (page.value - 1) * pageSize
  return filteredPosts.value.slice(start, start + pageSize)
})

function setTag(tag) {
  selectedTag.value = tag
}

function prevPage() {
  if (page.value > 1) page.value -= 1
}

function nextPage() {
  if (page.value < totalPages.value) page.value += 1
}

function select(id) {
  selectedId.value = id
  // 跳转到 /blog/:id
  router.push({ path: `/blog/${id}` })
}

// 筛选变化时回到第一页
watch([keyword, selectedTag, selectedYear, sortBy], () => {
  page.value = 1
})
watch(
  () => route.params.id,
  (newId) => {
    if (!newId) return
    if (posts.value.some((p) => p.id === newId)) {
      selectedId.value = newId
    }
  }
)
onMounted(async () => {
  try {
    const res = await fetch('/data/blog/posts.json')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    posts.value = Array.isArray(data) ? data : []

    if (posts.value.length === 0) return

    const routeId = route.params.id

    // 如果 URL 中带了 /blog/:id，且在列表里存在，就选它
    if (routeId && posts.value.some((p) => p.id === routeId)) {
      selectedId.value = routeId
    } else {
      // 否则默认选第一篇，并把 URL 规范成 /blog/第一个id
      selectedId.value = posts.value[0].id
      if (!route.params.id) {
        router.replace({ path: `/blog/${selectedId.value}` })
      }
    }
  } catch (e) {
    console.error('加载博客列表失败:', e)
  }
})

</script>

<style scoped>
.blog-page {
  display: flex;
  gap: 24px;
  align-items: stretch;
}

/* 左侧 */
.blog-sidebar {
  width: 340px;
  min-width: 260px;
  max-width: 380px;
  background: #ffffff;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
}

.blog-sidebar-header {
  margin-bottom: 8px;
}

.blog-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #111827;
}

.blog-subtitle {
  margin: 4px 0 0;
  font-size: 12px;
  color: #6b7280;
}

/* 筛选区 */
.blog-filters {
  margin-top: 10px;
  padding: 8px 10px;
  border-radius: 12px;
  background: #f9fafb;
}

.filter-block {
  margin-bottom: 8px;
}

.filter-label {
  display: block;
  font-size: 11px;
  color: #6b7280;
  margin-bottom: 4px;
}

.filter-input {
  width: 100%;
  padding: 6px 8px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  font-size: 12px;
  outline: none;
}

.filter-input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.16);
}

.filter-row {
  display: flex;
  gap: 8px;
}

.filter-select {
  width: 100%;
  padding: 4px 8px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  font-size: 12px;
  outline: none;
}

.filter-select:focus {
  border-color: #2563eb;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.chip {
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  font-size: 11px;
  color: #4b5563;
  cursor: pointer;
}

.chip.active {
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  border-color: transparent;
  color: #f9fafb;
}

/* 列表 */
.blog-list-wrapper {
  flex: 1;
  margin-top: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.list-header {
  font-size: 11px;
  color: #9ca3af;
  margin-bottom: 4px;
}

.blog-list {
  list-style: none;
  padding: 0;
  margin: 0;
  max-height: 100%;
  overflow-y: auto;
}

.blog-item {
  padding: 10px 10px;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.08s ease,
    box-shadow 0.15s ease;
  margin-bottom: 6px;
}

.blog-item:hover {
  background: #f3f4ff;
  transform: translateY(-1px);
}

.blog-item.active {
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.25);
  color: #f9fafb;
}

.blog-item-header {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  align-items: center;
}

.blog-item-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.blog-item-date {
  font-size: 12px;
  color: #9ca3af;
  white-space: nowrap;
}

.blog-item.active .blog-item-date {
  color: #e5e7eb;
}

.blog-item-meta {
  margin: 4px 0;
  font-size: 12px;
  color: #6b7280;
}

.blog-item.active .blog-item-meta {
  color: #e5e7eb;
}

.blog-item-summary {
  margin: 0;
  margin-top: 2px;
  font-size: 12px;
  color: #4b5563;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.blog-item.active .blog-item-summary {
  color: #e5e7eb;
}

.blog-item-tags {
  margin-top: 4px;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.tag-chip {
  padding: 2px 6px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.05);
  font-size: 11px;
  color: #4b5563;
}

.blog-item.active .tag-chip {
  background: rgba(15, 23, 42, 0.25);
  color: #f9fafb;
}

/* 分页 */
.pagination {
  margin-top: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 12px;
}

.page-btn {
  padding: 4px 8px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  cursor: pointer;
  font-size: 12px;
}

.page-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.page-info {
  color: #6b7280;
}

.state-text {
  font-size: 12px;
  color: #6b7280;
}

/* 右侧正文 */
.blog-main {
  flex: 1;
  min-width: 0;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.blog-article {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* 封面区域 */
.blog-cover {
  position: relative;
  height: 220px;
  background-size: cover;
  background-position: center;
  border-radius: 16px 16px 0 0;
  overflow: hidden;
}

.blog-cover-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(15, 23, 42, 0.72),
    rgba(15, 23, 42, 0.25)
  );
}

.blog-cover-text {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 16px;
  color: #f9fafb;
}

.blog-article-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
}

.blog-article-meta {
  margin-top: 6px;
  font-size: 13px;
  color: #e5e7eb;
  display: flex;
  align-items: center;
  gap: 4px;
}

.blog-article-meta .dot {
  font-size: 12px;
  opacity: 0.7;
}

/* 无封面时的标题区域 */
.blog-article-header {
  padding: 16px 20px 8px;
  border-bottom: 1px solid #e5e7eb;
}

.blog-article-header .blog-article-title {
  margin-bottom: 4px;
}

/* 正文 */
.blog-article-body {
  flex: 1;
  min-height: 0;
  padding: 16px 20px 20px;
  overflow-y: auto;
}

.markdown-body {
  max-width: 760px;
  margin: 0 auto;
}

/* 占位 */
.content-placeholder {
  margin: auto;
  text-align: center;
  font-size: 14px;
  color: #6b7280;
}

/* 响应式 */
@media (max-width: 900px) {
  .blog-page {
    flex-direction: column;
  }

  .blog-sidebar {
    width: 100%;
    max-width: 100%;
  }

  .blog-main {
    margin-top: 8px;
    height: auto;
  }

  .blog-article-body {
    max-height: 70vh;
  }
}
</style>
