<template>
  <section class="feedback" aria-labelledby="feedback-title">
    <div class="feedback-wrap">
      <!-- Thank-you screen -->
      <div v-if="sent" class="card thanks" role="status">
        <span class="thanks-mark" aria-hidden="true"><MarketingIcon name="check" :size="30" /></span>
        <h1 id="feedback-title" ref="thanksTitle" tabindex="-1">{{ s.thanks.title }}</h1>
        <p>{{ s.thanks.text }}</p>
        <p class="thanks-cta">{{ s.thanks.cta }} <a :href="PHONE_URL"><bdi dir="ltr">{{ PHONE_DISPLAY }}</bdi></a></p>
        <router-link to="/" class="fb-btn fb-btn-outline">{{ s.thanks.home }}</router-link>
      </div>

      <!-- The form -->
      <template v-else>
        <header class="fb-head">
          <p class="fb-eyebrow">{{ s.eyebrow }}</p>
          <h1 id="feedback-title">{{ s.title }}</h1>
          <p class="fb-intro">{{ s.intro }}</p>
        </header>

        <form class="card" novalidate @submit.prevent="onSubmit">
          <div v-if="errorList.length || errorMsg" ref="summary" class="fb-summary" role="alert" tabindex="-1">
            <p v-if="errorMsg">{{ errorMsg }}</p>
            <template v-if="errorList.length">
              <p>{{ s.errors.summary }}</p>
              <ul><li v-for="e in errorList" :key="e.id"><a :href="'#' + e.id" @click.prevent="focusField(e.id)">{{ e.text }}</a></li></ul>
            </template>
          </div>
          <p class="fb-required">{{ s.requiredNote }}</p>

          <!-- 1. Overall rating (required) -->
          <fieldset class="q" :aria-invalid="!!errors.rating" :aria-describedby="errors.rating ? 'err-rating' : undefined">
            <legend>1. {{ s.rating.legend }} <span class="req" aria-hidden="true">*</span></legend>
            <div class="stars">
              <label v-for="n in 5" :key="n" class="star">
                <input :id="n === 1 ? 'q-rating' : undefined" class="visually-hidden" type="radio" name="rating" :value="n"
                       v-model="form.rating" />
                <span class="star-face" :class="{ on: n <= form.rating }" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="34" height="34"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>
                </span>
                <span class="visually-hidden">{{ n }} {{ s.rating.of }}: {{ s.rating.labels[n - 1] }}</span>
              </label>
            </div>
            <p class="star-word" aria-hidden="true">{{ form.rating ? s.rating.labels[form.rating - 1] : '\u00a0' }}</p>
            <p v-if="errors.rating" id="err-rating" class="fb-error">{{ errors.rating }}</p>
          </fieldset>

          <!-- 2–6. Optional questions, in order: choices, and the 1–5 naturalness scale -->
          <template v-for="q in optionalQuestions" :key="q.key">
          <fieldset v-if="q.key !== 'naturalness'" class="q">
            <legend>{{ q.num }}. {{ s[q.copy].legend }}</legend>
            <div class="chips">
              <label v-for="(text, value) in s[q.copy].options" :key="value" class="chip">
                <input :id="value === q.first ? 'q-' + q.key : undefined" class="visually-hidden" type="radio"
                       :name="q.key" :value="value" v-model="form[q.key]" />
                <span class="chip-face">{{ text }}</span>
              </label>
            </div>
          </fieldset>

          <fieldset v-else class="q">
            <legend>{{ q.num }}. {{ s.naturalness.legend }}</legend>
            <div class="scale">
              <label v-for="n in 5" :key="n" class="chip num">
                <input :id="n === 1 ? 'q-naturalness' : undefined" class="visually-hidden" type="radio" name="naturalness"
                       :value="n" v-model="form.naturalness" />
                <span class="chip-face">{{ n }}<span class="visually-hidden"> {{ s.rating.of }}<template v-if="n === 1">, {{ s.naturalness.low }}</template><template v-if="n === 5">, {{ s.naturalness.high }}</template></span></span>
              </label>
            </div>
            <p class="scale-ends" aria-hidden="true"><span>1 · {{ s.naturalness.low }}</span><span>5 · {{ s.naturalness.high }}</span></p>
          </fieldset>
          </template>

          <!-- 7. Comments -->
          <div class="q field">
            <label for="q-comments" class="q-label">7. {{ s.comments.label }}</label>
            <textarea id="q-comments" v-model="form.comments" rows="4" :maxlength="MAX_COMMENTS" dir="auto"
                      :aria-invalid="!!errors.comments" aria-describedby="comments-count"></textarea>
            <small id="comments-count" class="counter">{{ s.comments.counter(form.comments.length, MAX_COMMENTS) }}</small>
            <p v-if="errors.comments" class="fb-error">{{ errors.comments }}</p>
          </div>

          <!-- 8. Optional details -->
          <fieldset class="q">
            <legend>8. {{ s.details.legend }}</legend>
            <div class="details">
              <div class="field">
                <label for="q-name">{{ s.details.name }}</label>
                <input id="q-name" v-model="form.name" type="text" maxlength="200" autocomplete="name" dir="auto"
                       :aria-invalid="!!errors.name" />
                <p v-if="errors.name" class="fb-error">{{ errors.name }}</p>
              </div>
              <div class="field">
                <label for="q-phone">{{ s.details.phone }}</label>
                <input id="q-phone" v-model="form.phone" type="tel" inputmode="tel" maxlength="30" autocomplete="tel"
                       dir="ltr" placeholder="+968" :aria-invalid="!!errors.phone"
                       :aria-describedby="errors.phone ? 'err-phone' : undefined" />
                <p v-if="errors.phone" id="err-phone" class="fb-error">{{ errors.phone }}</p>
              </div>
              <div class="field">
                <label for="q-company">{{ s.details.company }}</label>
                <input id="q-company" v-model="form.company" type="text" maxlength="200" autocomplete="organization"
                       dir="auto" :aria-invalid="!!errors.company" />
                <p v-if="errors.company" class="fb-error">{{ errors.company }}</p>
              </div>
            </div>
          </fieldset>

          <!-- 9. Consent (only with a phone number) -->
          <div class="q consent" :class="{ off: !hasPhone }">
            <label>
              <input id="q-contact" type="checkbox" v-model="form.contact_ok" :disabled="!hasPhone"
                     :aria-describedby="hasPhone ? undefined : 'contact-hint'" />
              <span>9. {{ s.contactOk }}</span>
            </label>
            <small v-if="!hasPhone" id="contact-hint">{{ s.contactOkHint }}</small>
          </div>

          <!-- Honeypot: hidden from people; bots that fill it are ignored by the server. -->
          <div class="visually-hidden" aria-hidden="true">
            <label for="q-website">Website</label>
            <input id="q-website" type="text" v-model="form.website" tabindex="-1" autocomplete="off" />
          </div>

          <button type="submit" class="fb-btn fb-btn-primary" :disabled="submitting">
            {{ submitting ? s.sending : s.submit }}
          </button>
          <p class="fb-privacy">{{ s.privacy }}</p>
        </form>
      </template>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import MarketingIcon from '../components/MarketingIcon.vue'
import { useLanguage } from '../composables/useLanguage.js'
import { useContactSubmit, formError, FEEDBACK_API_URL } from '../composables/useContactSubmit.js'
import { PHONE_DISPLAY, PHONE_URL } from '../constants.js'
import messages from '../i18n/feedback.js'

// Mirrors CallFeedback.MAX_COMMENTS_LEN and the phone check in the backend serializer.
const MAX_COMMENTS = 1000
const PHONE_RE = /^\+?[0-9 ()\-]{6,30}$/

const { lang } = useLanguage()
const s = computed(() => messages[lang.value] || messages.ar)
const { submitting, submit } = useContactSubmit(FEEDBACK_API_URL)

const optionalQuestions = [
  { key: 'understood', copy: 'understood', num: 2, first: 'yes' },
  { key: 'resolved', copy: 'resolved', num: 3, first: 'yes' },
  { key: 'call_language', copy: 'callLanguage', num: 4, first: 'ar' },
  { key: 'naturalness', num: 5 },
  { key: 'recommend', copy: 'recommend', num: 6, first: 'yes' },
]

const form = reactive({
  rating: 0, understood: '', resolved: '', call_language: '', naturalness: null, recommend: '',
  comments: '', name: '', phone: '', company: '', contact_ok: false, website: '',
})
const errors = reactive({})
const errorMsg = ref('')
const sent = ref(false)
const summary = ref(null)
const thanksTitle = ref(null)

const hasPhone = computed(() => form.phone.trim() !== '')
watch(hasPhone, (v) => { if (!v) form.contact_ok = false })

const FIELD_IDS = { rating: 'q-rating', comments: 'q-comments', phone: 'q-phone', name: 'q-name', company: 'q-company' }
const errorList = computed(() => Object.keys(FIELD_IDS).filter((k) => errors[k]).map((k) => ({ id: FIELD_IDS[k], text: errors[k] })))

function clearErrors() {
  for (const k of Object.keys(errors)) delete errors[k]
  errorMsg.value = ''
}

function validate() {
  clearErrors()
  if (!(form.rating >= 1 && form.rating <= 5)) errors.rating = s.value.errors.rating
  if (form.comments.length > MAX_COMMENTS) errors.comments = s.value.errors.comments
  const phone = form.phone.trim()
  if (phone && !PHONE_RE.test(phone)) errors.phone = s.value.errors.phone
  return errorList.value.length === 0
}

function focusField(id) {
  const el = document.getElementById(id)
  if (el) { el.focus(); el.scrollIntoView({ block: 'center', behavior: 'smooth' }) }
}

async function showProblems() {
  await nextTick()
  summary.value?.focus()
}

async function onSubmit() {
  if (!validate()) return showProblems()
  const src = new URLSearchParams(window.location.search).get('src') || ''
  const result = await submit({
    rating: form.rating, understood: form.understood, resolved: form.resolved,
    call_language: form.call_language, naturalness: form.naturalness, recommend: form.recommend,
    comments: form.comments.trim(), name: form.name.trim(), phone: form.phone.trim(),
    company: form.company.trim(), contact_ok: form.contact_ok && hasPhone.value,
    language: lang.value, src, website: form.website,
  })
  if (result.ok) {
    sent.value = true
    await nextTick()
    window.scrollTo({ top: 0 })
    thanksTitle.value?.focus()
    return
  }
  if (result.reason === 'busy') return
  if (result.reason === 'invalid') {
    const f = result.fields || {}
    if (f.rating) errors.rating = s.value.errors.rating
    if (f.comments) errors.comments = s.value.errors.comments
    if (f.phone) errors.phone = s.value.errors.phone
    if (f.name) errors.name = s.value.errors.long
    if (f.company) errors.company = s.value.errors.long
    if (!errorList.value.length) errorMsg.value = formError(lang.value, 'invalid')
  } else {
    errorMsg.value = formError(lang.value, result.reason)
  }
  showProblems()
}

// Messages follow a language switch.
watch(lang, () => { if (errorList.value.length || errorMsg.value) validate() })
</script>

<style scoped>
.feedback {
  --mojeeb: #034dc4;
  --mojeeb-dark: #023a94;
  --mojeeb-soft: #e8f0fd;
  padding: 28px 0 56px;
  background: radial-gradient(700px 360px at 50% -80px, rgba(3, 77, 196, .10), transparent 70%), var(--bg);
}
.feedback-wrap { width: min(640px, calc(100% - 32px)); margin-inline: auto; }
.fb-head { margin-bottom: 18px; text-align: center; }
.fb-eyebrow { margin: 0 0 8px; color: var(--mojeeb); font-size: 13px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
html[dir='rtl'] .fb-eyebrow { letter-spacing: 0; font-size: 14px; }
h1 { margin: 0 0 10px; color: var(--navy); font-size: clamp(26px, 7vw, 36px); line-height: 1.2; font-weight: 820; letter-spacing: -.02em; }
html[dir='rtl'] h1 { letter-spacing: 0; }
.fb-intro { margin: 0; color: var(--muted); font-size: 16px; line-height: 1.7; }
.card { padding: 22px 18px; border-radius: 20px; background: var(--card); border: 1px solid var(--line); box-shadow: 0 18px 46px rgba(11, 40, 68, .07); }
.fb-required { margin: 0 0 6px; color: var(--muted); font-size: 13.5px; }

.q { margin: 0; padding: 14px 0 16px; border: 0; border-bottom: 1px solid var(--line); min-width: 0; }
.q:last-of-type { border-bottom: 0; }
legend, .q-label { display: block; padding: 0; margin-bottom: 12px; color: var(--fg); font-size: 16px; font-weight: 750; line-height: 1.45; }
.req { color: var(--error); }

.stars { display: flex; gap: 6px; }
html[dir='rtl'] .stars { flex-direction: row; }
.star, .chip { position: relative; display: inline-flex; cursor: pointer; }
.star-face { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 12px; transition: transform .15s; }
.star-face svg { fill: #fff; stroke: #8aa3b7; stroke-width: 1.4; stroke-linejoin: round; transition: fill .15s, stroke .15s; }
.star-face.on svg { fill: #f5b301; stroke: #c98f00; }
.star:hover .star-face { transform: scale(1.08); }
.star input:focus-visible + .star-face { outline: 3px solid var(--mojeeb); outline-offset: 1px; }
.star-word { min-height: 1.5em; margin: 6px 0 0; color: var(--mojeeb); font-weight: 750; font-size: 14.5px; }

.chips, .scale { display: flex; flex-wrap: wrap; gap: 8px; }
.chip-face { display: inline-flex; align-items: center; justify-content: center; min-width: 84px; min-height: 44px; padding: 8px 16px; border-radius: 12px; border: 1.5px solid #b8cad8; color: var(--fg); background: #fff; font-weight: 700; font-size: 15px; transition: background-color .15s, border-color .15s, color .15s; }
.chip.num .chip-face { min-width: 48px; padding: 8px 0; }
.chip:hover .chip-face { border-color: var(--mojeeb); }
.chip input:checked + .chip-face { color: #fff; background: var(--mojeeb); border-color: var(--mojeeb); }
.chip input:focus-visible + .chip-face { outline: 3px solid var(--mojeeb); outline-offset: 2px; }
.scale-ends { display: flex; justify-content: space-between; gap: 12px; margin: 8px 0 0; color: var(--muted); font-size: 13px; }

.field { display: grid; gap: 6px; }
.field label { font-weight: 700; font-size: 14.5px; }
input[type='text'], input[type='tel'], textarea {
  width: 100%; padding: 12px 14px; border-radius: 12px; border: 1.5px solid #b8cad8; color: var(--fg);
  background: #fff; font-size: 16px; line-height: 1.5;
}
textarea { resize: vertical; min-height: 110px; }
input:focus-visible, textarea:focus-visible { outline: 3px solid var(--mojeeb); outline-offset: 1px; border-color: var(--mojeeb); }
[aria-invalid='true'] { border-color: var(--error) !important; }
.counter { color: var(--muted); font-size: 12.5px; }
.details { display: grid; gap: 14px; }

.consent label { display: flex; align-items: flex-start; gap: 10px; cursor: pointer; font-weight: 650; line-height: 1.5; }
.consent input { flex: none; width: 22px; height: 22px; margin: 1px 0 0; accent-color: var(--mojeeb); }
.consent.off label { color: var(--muted); cursor: not-allowed; }
.consent small { display: block; margin-top: 6px; margin-inline-start: 32px; color: var(--muted); font-size: 13px; }

.fb-error { margin: 8px 0 0; color: #b3261e; font-size: 14px; font-weight: 650; }
.fb-summary { margin-bottom: 8px; padding: 14px 16px; border-radius: 12px; border: 1.5px solid #e3a6a8; background: #fdf1f1; color: #8c1d18; }
.fb-summary:focus { outline: 3px solid var(--mojeeb); outline-offset: 2px; }
.fb-summary p { margin: 0 0 6px; font-weight: 700; }
.fb-summary ul { margin: 0; padding-inline-start: 20px; }
.fb-summary a { color: inherit; text-decoration: underline; }

.fb-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 14px 24px; border-radius: 14px; font-size: 16px; font-weight: 800; line-height: 1.3; text-align: center; transition: background-color .15s, transform .15s; }
.fb-btn-primary { width: 100%; margin-top: 20px; border: 0; color: #fff; background: var(--mojeeb); }
.fb-btn-primary:hover { background: var(--mojeeb-dark); }
.fb-btn-primary:disabled { opacity: .7; cursor: progress; }
.fb-btn-primary:focus-visible { outline: 3px solid var(--navy); outline-offset: 3px; }
.fb-btn-outline { border: 1.5px solid var(--mojeeb); color: var(--mojeeb); background: #fff; }
.fb-privacy { margin: 14px 0 0; color: var(--muted); font-size: 13.5px; line-height: 1.6; text-align: center; }

.thanks { text-align: center; padding: 34px 22px; }
.thanks h1:focus { outline: none; }
.thanks p { margin: 0 0 14px; color: var(--muted); font-size: 16.5px; line-height: 1.7; }
.thanks-mark { display: inline-grid; place-items: center; width: 64px; height: 64px; margin-bottom: 14px; border-radius: 50%; color: #fff; background: var(--mojeeb); }
.thanks-cta { color: var(--fg) !important; font-weight: 700; }
.thanks-cta a { color: var(--mojeeb); text-decoration: underline; white-space: nowrap; }

@media (min-width: 560px) {
  .card { padding: 30px 30px; }
  .details { grid-template-columns: 1fr 1fr; }
  .details .field:first-child { grid-column: 1 / -1; }
}
@media (prefers-reduced-motion: reduce) {
  .star-face, .chip-face, .fb-btn { transition: none; }
  .star:hover .star-face { transform: none; }
}
</style>
