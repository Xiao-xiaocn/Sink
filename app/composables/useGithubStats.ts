import { computed } from 'vue'
import { useFetch } from '#imports'

export function useGithubStats() {
  const { data } = useFetch<{ stars: number, forks: number }>('/api/github-stats')

  const rawStats = computed(() => ({
    stars: data.value?.stars ?? 0,
    forks: data.value?.forks ?? 0,
  }))

  return { rawStats }
}
