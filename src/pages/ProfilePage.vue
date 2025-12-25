<template>
  <div class="page profile-page">
    <!-- 加载中 / 兜底 -->
    <div v-if="loading" class="profile-state">
      正在加载个人信息...
    </div>

    <div v-else-if="!profile.title" class="profile-state">
      暂未配置个人信息。
    </div>

    <!-- 正常内容 -->
    <div v-else class="profile-layout">
      <!-- 顶部：头像 + 名称 + 一句话简介 -->
      <section class="profile-hero">
        <div class="profile-avatar">
          <!-- 有头像图片就优先用图片 -->
          <img
            v-if="profile.avatar"
            :src="profile.avatar"
            alt="头像"
          />
          <!-- 否则用首字母圆圈 -->
          <span v-else>
            {{ initials }}
          </span>
        </div>
        <div class="profile-hero-text">
          <h1 class="profile-name">{{ profile.title }}</h1>
          <p v-if="profile.subtitle" class="profile-tagline">
            {{ profile.subtitle }}
          </p>
        </div>
      </section>

      <!-- 主体：两列卡片 -->
      <section class="profile-main">
        <!-- 左列：简介 + 正在做的事 -->
        <div class="profile-column">
          <div v-if="profile.intro" class="profile-card">
            <h2>简介</h2>
            <p class="profile-intro">
              {{ profile.intro }}
            </p>
          </div>

          <div v-if="profile.projects.length" class="profile-card">
            <h2>正在做的事</h2>
            <ul class="profile-list">
              <li v-for="item in profile.projects" :key="item">
                {{ item }}
              </li>
            </ul>
          </div>
        </div>

        <!-- 右列：技术栈 + 联系方式 -->
        <div class="profile-column">
          <div v-if="profile.skills.length" class="profile-card">
            <h2>技术栈</h2>
            <div class="profile-skill-chips">
              <span
                v-for="s in profile.skills"
                :key="s"
                class="skill-chip"
              >
                {{ s }}
              </span>
            </div>
          </div>

          <div v-if="profile.contacts.length" class="profile-card">
            <h2>联系方式</h2>
            <ul class="profile-contact-list">
              <li v-for="c in profile.contacts" :key="c">
                {{ c }}
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'

const loading = ref(true)

const profile = ref({
  title: '',
  subtitle: '',
  intro: '',
  skills: [],
  projects: [],
  contacts: [],
  avatar: '' // 新增：头像地址
})

// 头像上的首字母（或者第一个字）
const initials = computed(() => {
  const t = (profile.value.title || '').trim()
  if (!t) return '?'
  const ch = t[0]
  if (/[a-zA-Z]/.test(ch)) return ch.toUpperCase()
  return ch
})

onMounted(async () => {
  try {
    const res = await fetch('/data/profile/profile.md')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const md = await res.text()
    profile.value = parseProfileMarkdown(md)
  } catch (e) {
    console.error('加载 profile.md 失败:', e)
  } finally {
    loading.value = false
  }
})

/**
 * 解析 profile.md
 *
 * 推荐 md 结构示例：
 *
 * # smalljoe
 *
 * ![avatar](/data/profile/avatar.jpg)
 *
 * ## 简介
 * 写几句话介绍自己...
 *
 * ## 技术栈
 * - 深度学习 / 大模型
 * - 前端（Vue3 / React）
 *
 * ## 正在做的事
 * - 多模态选择器实验
 *
 * ## 联系方式
 * - 邮箱：xxx@example.com
 *
 * 头像也可以用：
 * **头像**：/data/profile/avatar.jpg
 */
function parseProfileMarkdown(md) {
  const result = {
    title: '',
    subtitle: '',
    intro: '',
    skills: [],
    projects: [],
    contacts: [],
    avatar: ''
  }

  if (!md) return result

  const lines = md.split(/\r?\n/)

  // 标题：第一行以 # 开头
  for (const line of lines) {
    const m = line.match(/^#\s+(.*)/)
    if (m) {
      result.title = m[1].trim()
      break
    }
  }

  // 解析头像：支持两种写法
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) continue

    // 方式1：Markdown 图片语法 ![avatar](url) 或 ![头像](url)
    if (!result.avatar) {
      const imgMatch = line.match(/!\[(?:avatar|头像)\]\((.+?)\)/i)
      if (imgMatch) {
        result.avatar = imgMatch[1].trim()
        continue
      }
    }

    // 方式2：**头像**：url
    if (!result.avatar) {
      const avatarMatch = line.match(/\*\*(?:头像|Avatar)\*\*\s*[:：]\s*(.+)/i)
      if (avatarMatch) {
        result.avatar = avatarMatch[1].trim()
        continue
      }
    }
  }

  // 分段解析：## 简介 / ## 技术栈 / ## 正在做的事 / ## 联系方式
  let currentSection = null
  const sections = {
    intro: [],
    skills: [],
    projects: [],
    contacts: []
  }

  for (const rawLine of lines) {
    const line = rawLine.replace(/\r/g, '')

    // 二级标题
    const secMatch = line.match(/^##\s+(.*)/)
    if (secMatch) {
      const name = secMatch[1].trim()
      if (name.includes('简介')) currentSection = 'intro'
      else if (name.match(/技术|技能|栈/)) currentSection = 'skills'
      else if (name.match(/正在做|项目|工作/)) currentSection = 'projects'
      else if (name.match(/联系/)) currentSection = 'contacts'
      else currentSection = null
      continue
    }

    if (!currentSection) continue

    const trimmed = line.trim()
    if (!trimmed) continue

    sections[currentSection].push(trimmed)
  }

  // Intro：所有行拼成一段
  if (sections.intro.length) {
    result.intro = sections.intro
      .map((l) => l.replace(/^-\s*/, '').trim())
      .join(' ')
  }

  // 技术栈：支持 bullet + 逗号/斜杠分隔
  if (sections.skills.length) {
    const skillItems = []
    for (const l of sections.skills) {
      const text = l.replace(/^-\s*/, '').trim()
      if (!text) continue
      const parts = text
        .split(/[、，,/|]+/)
        .map((s) => s.trim())
        .filter(Boolean)
      skillItems.push(...parts)
    }
    result.skills = [...new Set(skillItems)]
  }

  // 正在做的事：逐条收集
  if (sections.projects.length) {
    result.projects = sections.projects
      .map((l) => l.replace(/^-\s*/, '').trim())
      .filter(Boolean)
  }

  // 联系方式：逐条收集
  if (sections.contacts.length) {
    result.contacts = sections.contacts
      .map((l) => l.replace(/^-\s*/, '').trim())
      .filter(Boolean)
  }

  // 如果没有结构化 section，就把正文当简介
  const hasStructured =
    sections.intro.length ||
    sections.skills.length ||
    sections.projects.length ||
    sections.contacts.length

  if (!hasStructured) {
    const rest = lines
      .filter((l) => !l.trim().startsWith('#'))
      .map((l) => l.trim())
      .filter(Boolean)
    if (rest.length) {
      result.intro = rest.join(' ')
    }
  }

  // 一句话简介：优先技能，其次 intro 前 40 字
  if (result.skills.length) {
    result.subtitle = result.skills.join(' · ')
  } else if (result.intro) {
    result.subtitle = result.intro.slice(0, 40)
  }

  return result
}
</script>

<style scoped>
.profile-page {
  max-width: 1100px;
  margin: 0 auto;
}

.profile-state {
  padding: 40px 0;
  text-align: center;
  font-size: 14px;
  color: #6b7280;
}

.profile-layout {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 顶部：头像 + 名称 */
.profile-hero {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #ffffff;
  border-radius: 16px;
  padding: 16px 20px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

/* 头像容器：既支持图片，也支持首字母 */
.profile-avatar {
  width: 72px;
  height: 72px;
  border-radius: 999px;
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 30% 20%, #60a5fa, #4f46e5);
  color: #f9fafb;
  font-size: 32px;
  font-weight: 700;
}

/* 有图片时，铺满圆形区域 */
.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 没图片时，用首字母 span 居中 */
.profile-avatar span {
  display: inline-block;
}

.profile-hero-text {
  min-width: 0;
}

.profile-name {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
}

.profile-tagline {
  margin: 4px 0 0;
  font-size: 13px;
  color: #4b5563;
}

/* 主体两列 */
.profile-main {
  display: flex;
  gap: 16px;
}

.profile-column {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.profile-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 14px 18px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
}

.profile-card h2 {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 600;
  color: #111827;
}

.profile-intro {
  margin: 0;
  font-size: 14px;
  color: #4b5563;
  line-height: 1.7;
}

/* 列表样式 */
.profile-list,
.profile-contact-list {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  color: #374151;
}

/* 技能 chips */
.profile-skill-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.skill-chip {
  padding: 4px 10px;
  border-radius: 999px;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 12px;
}

/* 响应式 */
@media (max-width: 900px) {
  .profile-main {
    flex-direction: column;
  }

  .profile-hero {
    align-items: flex-start;
  }
}
</style>
