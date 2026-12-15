<script setup lang="ts">
import { AreaChart, ArrowRight, QrCode, Smartphone } from '@lucide/vue'

const slug = ref('')
const requestUrl = useRequestURL()
const exampleShortUrl = computed(() => `${requestUrl.origin}/example`)

function normalizeInput(value: string) {
  const trimmed = value.trim()
  if (!trimmed)
    return ''

  try {
    const url = new URL(trimmed)
    return url.pathname.replace(/^\/+|\/+$/g, '')
  }
  catch {
    return trimmed.replace(/^\/+|\/+$/g, '')
  }
}

const previewSlug = computed(() => normalizeInput(slug.value) || 'example')

function openShortLink() {
  const targetSlug = normalizeInput(slug.value)
  if (!targetSlug)
    return

  navigateTo(`/${encodeURI(targetSlug)}`, { external: true })
}
</script>

<template>
  <section
    class="
      relative flex min-h-[calc(100svh-5rem-env(safe-area-inset-top))]
      items-center overflow-hidden
    "
  >
    <div
      aria-hidden="true"
      class="
        pointer-events-none absolute inset-0
        bg-[radial-gradient(circle_at_center,var(--muted-foreground)_1px,transparent_1px)]
        mask-[radial-gradient(ellipse_58%_58%_at_50%_42%,black,transparent)]
        bg-size-[26px_26px] opacity-20
      "
    />

    <div
      class="
        relative mx-auto w-full max-w-2xl px-6 py-16 text-center
        sm:py-20
      "
    >
      <p
        class="
          inline-flex animate-in items-center gap-2.5 font-mono text-[11px]
          font-medium tracking-[0.28em] text-muted-foreground uppercase
          duration-700 ease-out fill-mode-backwards fade-in
          slide-in-from-bottom-3
        "
      >
        <span class="relative flex size-1.5" aria-hidden="true">
          <span
            class="
              absolute inline-flex size-full animate-ping rounded-full
              bg-success opacity-60
            "
          />
          <span class="relative inline-flex size-1.5 rounded-full bg-success" />
        </span>
        Sink / Short Link
      </p>

      <h1
        class="
          mt-6 animate-in text-5xl font-semibold tracking-tight text-balance
          delay-75 duration-700 ease-out fill-mode-backwards fade-in
          slide-in-from-bottom-3
          sm:text-6xl
          lg:text-7xl
        "
      >
        {{ $t('home.hero.short_link.title') }}
      </h1>
      <p
        class="
          mx-auto mt-5 max-w-md animate-in text-base text-balance
          text-muted-foreground delay-150 duration-700 ease-out
          fill-mode-backwards fade-in slide-in-from-bottom-3
          sm:text-lg
        "
      >
        {{ $t('home.hero.short_link.description') }}
      </p>

      <form
        class="
          mx-auto mt-10 flex w-full max-w-xl animate-in items-center gap-2
          rounded-full border bg-card/80 p-1.5 pl-2 shadow-lg
          shadow-foreground/5 transition-[box-shadow,border-color] delay-200
          duration-700 ease-out fill-mode-backwards fade-in
          slide-in-from-bottom-3
          focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20
          dark:shadow-none
        "
        @submit.prevent="openShortLink"
      >
        <span
          aria-hidden="true"
          class="
            flex size-9 shrink-0 items-center justify-center rounded-full border
            bg-muted/60 font-mono text-sm text-muted-foreground select-none
          "
        >
          /
        </span>
        <label for="short-link-search" class="sr-only">Short link</label>
        <input
          id="short-link-search"
          v-model="slug"
          type="text"
          inputmode="url"
          autocomplete="off"
          spellcheck="false"
          :placeholder="$t('home.hero.short_link.placeholder', { url: exampleShortUrl })"
          class="
            h-10 min-w-0 flex-1 bg-transparent px-1 text-base text-ellipsis
            outline-none
            placeholder:text-muted-foreground/70
          "
        >
        <kbd
          class="
            hidden shrink-0 items-center rounded-md border bg-muted/60 px-1.5
            py-0.5 font-mono text-[10px] tracking-wider text-muted-foreground
            uppercase
            md:inline-flex
          "
        >
          Enter
        </kbd>
        <Button
          type="submit"
          size="lg"
          class="group h-10 shrink-0 gap-1.5 rounded-full px-5"
        >
          <span>{{ $t('home.hero.short_link.action') }}</span>
          <ArrowRight
            aria-hidden="true"
            class="
              size-4 transition-transform duration-200
              group-hover:translate-x-0.5
            "
          />
        </Button>
      </form>

      <p
        class="
          mx-auto mt-4 flex max-w-md items-center justify-center gap-1.5
          font-mono text-xs text-muted-foreground
        "
        aria-hidden="true"
      >
        <span class="text-success">→</span>
        <span class="truncate">
          {{ requestUrl.origin }}/<span class="text-foreground">{{ previewSlug }}</span>
        </span>
      </p>

      <ul
        class="
          mt-14 flex animate-in flex-wrap items-center justify-center gap-x-7
          gap-y-3 text-sm text-muted-foreground delay-300 duration-700 ease-out
          fill-mode-backwards fade-in slide-in-from-bottom-3
        "
      >
        <li class="inline-flex items-center gap-2">
          <AreaChart aria-hidden="true" class="size-4 text-foreground/60" />
          {{ $t('home.features.analytics.title') }}
        </li>
        <li class="inline-flex items-center gap-2">
          <Smartphone aria-hidden="true" class="size-4 text-foreground/60" />
          {{ $t('home.features.device_routing.title') }}
        </li>
        <li class="inline-flex items-center gap-2">
          <QrCode aria-hidden="true" class="size-4 text-foreground/60" />
          {{ $t('home.features.qr_code.title') }}
        </li>
      </ul>
    </div>
  </section>
</template>
