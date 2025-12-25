import { createRouter, createWebHistory } from 'vue-router'

import BlogPage from '@/pages/BlogPage.vue'
import ProfilePage from '@/pages/ProfilePage.vue'
import NavSitePage from '@/pages/NavSitePage.vue'

const routes = [
  { path: '/', redirect: '/blog' },
  { path: '/blog', component: BlogPage },
  { path: '/blog/:id', component: BlogPage },
  { path: '/profile', component: ProfilePage },
  { path: '/nav', component: NavSitePage }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
