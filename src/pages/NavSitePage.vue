<template>
  <div class="page nav-page">
    <h2 class="nav-title">导航站</h2>
    <p class="nav-subtitle">按类别整理的一些常用站点，点击即可新窗口打开。</p>

    <!-- 顶部类别选项 -->
    <div class="nav-category-tabs" v-if="categories.length">
      <button
        v-for="cat in categories"
        :key="cat"
        class="nav-tab"
        :class="{ active: cat === activeCategory }"
        @click="setActiveCategory(cat)"
      >
        <span class="nav-tab-label">{{ cat }}</span>
        <span class="nav-tab-count">
          {{ itemsByCategory[cat]?.length || 0 }}
        </span>
      </button>
    </div>

    <!-- 没有数据的情况 -->
    <div v-if="!categories.length && !loading && !error" class="nav-empty">
      暂无导航链接，请先通过管理后台添加。
    </div>

    <div v-if="loading" class="nav-state">正在加载导航数据...</div>
    <div v-if="error" class="nav-state nav-state-error">
      加载失败：{{ error }}
    </div>

    <!-- 当前类别的横向滑动区域 -->
    <div
      v-if="activeCategory && itemsByCategory[activeCategory]?.length"
      class="nav-slider-wrapper"
    >
      <div class="nav-slider" ref="sliderRef">
        <a
          v-for="item in itemsByCategory[activeCategory]"
          :key="item.id"
          class="nav-card"
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img :src="item.image" :alt="item.title" />
          <h3 class="nav-card-title">{{ item.title }}</h3>
          <p class="nav-card-desc">{{ item.desc }}</p>
        </a>
      </div>
    </div>

    <!-- 当前类别没有任何链接 -->
    <div
      v-else-if="activeCategory && !itemsByCategory[activeCategory]?.length && !loading"
      class="nav-empty"
    >
      当前类别下还没有链接。
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'

const items = ref([])
const loading = ref(false)
const error = ref('')
const activeCategory = ref(null)
const sliderRef = ref(null)

// 按分类分组后的数据 { [category]: NavItem[] }
const itemsByCategory = computed(() => {
  const map = {}
  for (const item of items.value) {
    const cat = item.category || '未分类'
    if (!map[cat]) map[cat] = []
    map[cat].push(item)
  }
  return map
})

// 所有分类列表（按名字排序）
const categories = computed(() => {
  const keys = Object.keys(itemsByCategory.value)
  keys.sort()
  return keys
})

function setActiveCategory(cat) {
  activeCategory.value = cat
  // 切换分类时让滑动区域回到最左
  if (sliderRef.value) {
    sliderRef.value.scrollTo({ left: 0, behavior: 'smooth' })
  }
}

onMounted(async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch('/data/nav/nav-items.json')
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }
    const data = await res.json()
    items.value = Array.isArray(data) ? data : []
    // 默认选中第一个类别
    if (categories.value.length > 0) {
      activeCategory.value = categories.value[0]
    }
  } catch (e) {
    console.error('加载导航数据失败:', e)
    error.value = e?.message || '未知错误'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.nav-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.nav-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.nav-subtitle {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
}

/* 顶部类别 Tab */
.nav-category-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.nav-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  font-size: 12px;
  color: #4b5563;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease,
    transform 0.08s ease, box-shadow 0.15s ease;
}

.nav-tab:hover {
  background: #eff6ff;
  border-color: #bfdbfe;
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(37, 99, 235, 0.18);
}

.nav-tab.active {
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  border-color: transparent;
  color: #f9fafb;
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4);
}

.nav-tab-label {
  white-space: nowrap;
}

.nav-tab-count {
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.12);
  font-size: 11px;
}

/* 横向滑动区域 */
.nav-slider-wrapper {
  margin-top: 12px;
  padding: 8px 0;
}

.nav-slider {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 4px;
  scroll-snap-type: x mandatory;
}

.nav-slider::-webkit-scrollbar {
  height: 6px;
}

.nav-slider::-webkit-scrollbar-track {
  background: transparent;
}

.nav-slider::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 999px;
}

/* 复用全局 nav-card 的整体风格，这里补充一点细节 */
.nav-card {
  flex: 0 0 240px;
  scroll-snap-align: start;
  text-decoration: none;
  color: inherit;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.nav-card img {
  width: 100%;
  height: 120px;
  object-fit: contain;
  background: #e5e7eb;
  border-radius: 8px;
}

.nav-card-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.nav-card-desc {
  margin: 0;
  font-size: 12px;
  color: #6b7280;
}

/* 状态 & 空数据 */
.nav-state {
  font-size: 13px;
  color: #6b7280;
  margin-top: 8px;
}

.nav-state-error {
  color: #dc2626;
}

.nav-empty {
  margin-top: 16px;
  font-size: 13px;
  color: #6b7280;
}

/* 小屏适配 */
@media (max-width: 768px) {
  .nav-card {
    flex: 0 0 200px;
  }
}
</style>
