<template>
  <div class="space-y-3">
    <div class="flex gap-2 mb-1 flex-wrap">
      <button @click="formatJson" class="btn btn-primary text-sm">{{ t('toolbox.format') }}</button>
      <button @click="minifyJson" class="btn btn-outline text-sm">{{ t('toolbox.minify') }}</button>
      <button @click="escapeJson" class="btn btn-outline text-sm">{{ t('toolbox.escape') }}</button>
      <button @click="unescapeJson" class="btn btn-outline text-sm">{{ t('toolbox.unescape') }}</button>
      <button @click="loadSample" class="btn btn-outline text-sm">{{ t('toolbox.sample') }}</button>
      <button v-if="output" @click="copyResult(output)" class="btn btn-outline text-sm ml-auto">{{ t('toolbox.copy') }}</button>
    </div>
    <div v-if="error" class="text-xs text-red-500">{{ error }}</div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
      <div>
        <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">{{ t('toolbox.input') }}</label>
        <textarea v-model="input" class="input font-mono text-sm resize-none" rows="16" :placeholder="t('toolbox.jsonInputHint')"></textarea>
      </div>
      <div>
        <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">{{ t('toolbox.output') }}</label>
        <textarea v-model="output" readonly class="input font-mono text-sm resize-none bg-gray-50 dark:bg-gray-900" rows="16" :placeholder="t('toolbox.outputHint')"></textarea>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useToolHelper } from '../../composables/useToolHelper'

const { t, copyResult } = useToolHelper()

const input = ref('')
const output = ref('')
const error = ref('')

const sampleJson = JSON.stringify({
  name: "Claude",
  version: "4.6",
  features: ["format", "minify", "escape", "unescape"],
  config: {
    theme: "dark",
    language: "zh-CN",
    plugins: [
      { id: 1, name: "JSON Formatter", enabled: true },
      { id: 2, name: "Base64 Codec", enabled: false }
    ]
  },
  metadata: {
    createdAt: "2026-04-14T10:00:00Z",
    tags: ["toolbox", "utility"],
    stats: { views: 1024, stars: 256 }
  }
}, null, 2)

function loadSample() {
  input.value = sampleJson
  output.value = ''
  error.value = ''
}

function formatJson() {
  error.value = ''
  try { output.value = JSON.stringify(JSON.parse(input.value), null, 2) }
  catch (e) { error.value = e.message }
}

function minifyJson() {
  error.value = ''
  try { output.value = JSON.stringify(JSON.parse(input.value)) }
  catch (e) { error.value = e.message }
}

function escapeJson() {
  error.value = ''
  const val = input.value.trim()
  if (!val) return
  output.value = val
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')
}

function unescapeJson() {
  error.value = ''
  const val = input.value.trim()
  if (!val) return
  try {
    output.value = JSON.parse(`"${val.replace(/^"|"$/g, '')}"`)
  } catch {
    output.value = val
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\')
  }
}
</script>
