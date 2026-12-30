<template>
  <TheHeader />
  <main id="main-content"><router-view /></main>
  <TheFooter />
</template>
<script setup>
import { onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import TheHeader from './components/TheHeader.vue'
import TheFooter from './components/TheFooter.vue'
import { useLanguage } from './composables/useLanguage.js'
const { lang, setLang } = useLanguage()
const route = useRoute()
onMounted(() => {
  // ?lang=en / ?lang=ar opens the site in that language (e.g. a link for Google's reviewers).
  const asked = new URLSearchParams(window.location.search).get('lang')
  const saved = asked === 'en' || asked === 'ar' ? asked : localStorage.getItem('fss-lang')
  setLang(saved === 'en' ? 'en' : 'ar')
})
watch([lang, () => route.path], ([l, path]) => {
  document.title = path === '/voicegate-demo'
    ? (l === 'ar' ? 'اطلب تجربة مُجيب | Future Smart Support' : 'Request a MOJEEB Demo | Future Smart Support')
    : path === '/feedback'
    ? (l === 'ar' ? 'شاركنا رأيك في مكالمتك مع مُجيب | Future Smart Support' : 'Share your feedback on your call with MOJEEB | Future Smart Support')
    : (l === 'ar' ? 'مُجيب | المساعد الهاتفي الذكي للأعمال | Future Smart Support' : 'MOJEEB | The AI Phone Assistant for Businesses | Future Smart Support')
}, { immediate: true })
</script>
<style>
main { min-height:65vh; }
</style>
