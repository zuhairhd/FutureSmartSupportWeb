<template>
  <footer class="fss-footer">
    <div class="container footer-main">
      <div class="footer-brand">
        <div class="footer-logo"><img :src="logoUrl" alt="Future Smart Support" width="589" height="200" /><small>{{ c.tagline }}</small></div>
        <p>{{ c.description }}</p>
      </div>
      <div class="footer-column"><b>{{ c.explore }}</b>
        <router-link :to="{path:'/',hash:'#offer'}">{{ c.offer }}</router-link>
        <router-link :to="{path:'/',hash:'#how'}">{{ c.benefits }}</router-link>
        <router-link :to="{path:'/',hash:'#box'}">{{ c.pbx }}</router-link>
        <router-link :to="{path:'/',hash:'#company-profile'}">{{ c.profile }}</router-link>
        <router-link :to="{path:'/',hash:'#faq'}">{{ c.faq }}</router-link>
        <router-link :to="{path:'/',hash:'#demo'}">{{ c.demo }}</router-link>
        <router-link to="/voicegate-demo">{{ c.mojebPage }}</router-link>
        <a href="/Mojeeb.pdf" download="Mojeeb.pdf" type="application/pdf">{{ c.booklet }}</a>
        <router-link :to="{path:'/',hash:'#contact'}">{{ c.contactForm }}</router-link>
        <router-link to="/feedback">{{ c.feedback }}</router-link>
      </div>
      <div class="footer-column"><b>{{ c.contact }}</b>
        <a :href="phoneHref()">{{ c.phone }} <bdi dir="ltr">+968 2420 2829</bdi></a>
        <a href="mailto:majid@FutureSmartSupport.com">majid@FutureSmartSupport.com</a>
        <a class="footer-social" :href="INSTAGRAM_URL" target="_blank" rel="noopener" :aria-label="c.instagram"><MarketingIcon name="instagram" :size="18" /><bdi dir="ltr">{{ INSTAGRAM_HANDLE }}</bdi></a>
        <span>{{ c.location }}</span>
      </div>
    </div>
    <div class="container footer-bottom">
      <span>© {{ year }} Future Smart Support. {{ c.rights }}</span>
      <nav :aria-label="c.legal"><router-link to="/privacy">{{ c.privacy }}</router-link><router-link to="/terms">{{ c.terms }}</router-link></nav>
    </div>
  </footer>
</template>
<script setup>
import { computed } from 'vue'
import { useLanguage } from '../composables/useLanguage.js'
import { phoneHref } from '../offer.js'
import { INSTAGRAM_URL, INSTAGRAM_HANDLE } from '../constants.js'
import MarketingIcon from './MarketingIcon.vue'
import logoUrl from '../../assets/FSS_Logo_light.png'
const { lang } = useLanguage()
const year = new Date().getFullYear()
const c = computed(() => lang.value === 'ar'
  ? {instagram:'تابعنا على إنستغرام (يفتح في نافذة جديدة)',tagline:'مُجيب · مساعد صوتي ذكي ونظام PBX مدمج',description:'أشخاص. تقنية. غدٌ أذكى. من أجل عُمان أذكى.',explore:'استكشف',faq:'الأسئلة الشائعة',offer:'اطلب عرض سعر',profile:'ملف الشركة',benefits:'كيف يعمل',pbx:'ماذا تحصل',demo:'اطلب عرضًا توضيحيًا',mojebPage:'صفحة العرض التوضيحي',booklet:'تحميل كتيّب مُجيب (PDF)',contactForm:'نموذج التواصل',feedback:'شاركنا رأيك',phone:'هاتف',contact:'تواصل معنا',location:'مسقط، سلطنة عُمان',rights:'جميع الحقوق محفوظة.',privacy:'الخصوصية',terms:'الشروط والأحكام',legal:'الروابط القانونية'}
  : {instagram:'Follow us on Instagram (opens in a new tab)',tagline:'MOJEEB · AI voice assistant + built-in PBX',description:'People. Technology. A Smarter Tomorrow. For a Smarter Oman.',explore:'Explore',faq:'FAQ',offer:'Get a quote',profile:'Company profile',benefits:'How it works',pbx:'What’s in the box',demo:'Request a Demo',mojebPage:'MOJEEB demo page',booklet:'Download MOJEEB booklet (PDF, Arabic)',contactForm:'Contact form',feedback:'Share your feedback',phone:'Phone',contact:'Get in touch',location:'Muscat, Sultanate of Oman',rights:'All rights reserved.',privacy:'Privacy',terms:'Terms',legal:'Legal links'})
</script>
<style scoped>
.fss-footer { background:#05192e; color:#fff; padding:57px 0 21px; }
.footer-main { display:grid; grid-template-columns:1.6fr .7fr 1fr; gap:70px; padding-bottom:50px; }
.footer-logo { display:flex; flex-direction:column; align-items:flex-start; gap:12px; }
.footer-logo img { height:52px; width:auto; }.footer-logo small { font-size:12px; color:#42ddd4; font-weight:700; }
.footer-brand p { max-width:330px; color:#97b6c7; font-size:13px; line-height:1.8; margin-top:19px; }
.footer-column { display:flex; flex-direction:column; align-items:flex-start; gap:13px; font-size:13px; }.footer-column b { margin-bottom:8px; font-size:14px; }.footer-column a,.footer-column span { color:#a8c3d1; }.footer-column a:hover { color:#4be3d7; opacity:1; }
.footer-bottom { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:18px; color:#84a4b6; border-top:1px solid rgba(173,210,226,.15); padding-top:20px; font-size:12px; }.footer-bottom nav { display:flex; gap:22px; }.footer-bottom a:hover { color:#4be3d7; }
@media(max-width:800px) { .footer-main { grid-template-columns:1fr 1fr; gap:35px; }.footer-brand { grid-column:1/-1; } }
@media(max-width:520px) { .footer-main { grid-template-columns:1fr; gap:30px; }.footer-brand { grid-column:1; }.footer-bottom { flex-direction:column; align-items:flex-start; } }
.footer-social { display:inline-flex; align-items:center; gap:8px; }
</style>
