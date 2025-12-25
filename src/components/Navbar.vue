<template>
  <nav class="navbar">
    <div class="nav-left">
      <span class="logo">MySite</span>
    </div>
    <ul class="nav-menu">
      <li :class="{ active: isActive('/blog') }">
        <RouterLink to="/blog">博客</RouterLink>
      </li>
      <li :class="{ active: isActive('/profile') }">
        <RouterLink to="/profile">个人信息</RouterLink>
      </li>
      <li :class="{ active: isActive('/nav') }">
        <RouterLink to="/nav">导航站</RouterLink>
      </li>
    </ul>
  </nav>
</template>

<script setup>
import { useRoute, RouterLink } from 'vue-router'

const route = useRoute()

function isActive(prefix) {
  return route.path.startsWith(prefix)
}
</script>
