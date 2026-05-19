<template>
  <div class="space-y-4">
    <!-- Expression input + copy -->
    <div>
      <div class="flex items-center gap-2">
        <input v-model="expr" type="text" class="input font-mono text-sm flex-1" placeholder="* * * * * ?" />
        <button @click="copyResult(expr.trim())" class="btn btn-outline text-sm flex-shrink-0" :disabled="!expr.trim()">{{ t('toolbox.copy') }}</button>
      </div>
      <div class="flex flex-wrap gap-1.5 mt-2">
        <button v-for="p in presets" :key="p.value" @click="expr = p.value"
          class="btn btn-outline text-xs px-2 py-1">{{ p.label }}</button>
      </div>
    </div>

    <!-- Error -->
    <div v-if="error" class="text-xs text-red-500">{{ error }}</div>

    <!-- Visual field editor -->
    <div v-if="!error" class="border-t border-gray-100 dark:border-gray-700 pt-4 space-y-3">
      <label class="block text-xs font-medium text-gray-500 dark:text-gray-400">{{ t('toolbox.cronFieldEditor') }}</label>
      <div v-for="(field, idx) in fieldDefs" :key="idx" class="space-y-1.5">
        <div class="flex items-center gap-2">
          <span class="text-xs font-medium text-gray-600 dark:text-gray-300 w-16 flex-shrink-0">{{ field.label }}</span>
          <select v-model="fieldModes[idx]" @change="onModeChange(idx)"
            class="input text-xs py-1 px-2 w-auto min-w-[120px]">
            <option value="every">{{ t('toolbox.cronModeEvery') }}</option>
            <option value="interval">{{ t('toolbox.cronModeInterval') }}</option>
            <option value="specific">{{ t('toolbox.cronModeSpecific') }}</option>
            <option v-if="idx === 3 || idx === 5" value="none">{{ t('toolbox.cronModeNone') }}</option>
          </select>
          <select v-if="fieldModes[idx] === 'interval'" v-model="fieldIntervals[idx]" @change="syncFromEditor"
            class="input text-xs py-1 px-2 w-auto">
            <option v-for="n in intervalOptions(field)" :key="n" :value="n">{{ n }}</option>
          </select>
        </div>
        <!-- Specific value grid -->
        <div v-if="fieldModes[idx] === 'specific'" class="flex flex-wrap gap-1 ml-18 pl-0.5">
          <button v-for="v in field.values" :key="v.val"
            @click="toggleSpecific(idx, v.val)"
            class="text-xs px-2 py-1 rounded-md border transition-colors"
            :class="fieldSpecific[idx].has(v.val)
              ? 'bg-blue-500 text-white border-blue-500 dark:bg-blue-600 dark:border-blue-600'
              : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-blue-300 dark:hover:border-blue-500'">
            {{ v.display }}
          </button>
        </div>
      </div>
    </div>

    <!-- Description & next runs -->
    <div v-if="description" class="border-t border-gray-100 dark:border-gray-700 pt-4 space-y-3">
      <div>
        <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">{{ t('toolbox.cronDescription') }}</label>
        <div class="input bg-gray-50 dark:bg-gray-900 text-sm">{{ description }}</div>
      </div>
      <div>
        <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">{{ t('toolbox.cronNext5') }}</label>
        <div class="space-y-1">
          <div v-for="(run, i) in nextRuns" :key="i"
            class="input bg-gray-50 dark:bg-gray-900 font-mono text-sm py-1.5 flex items-center justify-between">
            <span>{{ run.time }}</span>
            <span class="text-xs text-gray-400 dark:text-gray-500 font-sans">{{ run.relative }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, reactive } from 'vue'
import { useToolHelper } from '../../composables/useToolHelper'

const { t, copyResult } = useToolHelper()

const expr = ref('')
const error = ref('')
const description = ref('')
const nextRuns = ref([])

// Editor state - 6 fields: second, minute, hour, day, month, weekday
const fieldModes = reactive(['every', 'every', 'every', 'every', 'every', 'every'])
const fieldIntervals = reactive([2, 2, 2, 2, 2, 2])
const fieldSpecific = reactive([new Set(), new Set(), new Set(), new Set(), new Set(), new Set()])

// Suppress sync loops
let syncFromEditorLock = false
let syncFromInputLock = false

const monthNames = () => [
  t('toolbox.cronJan'), t('toolbox.cronFeb'), t('toolbox.cronMar'),
  t('toolbox.cronApr'), t('toolbox.cronMay'), t('toolbox.cronJun'),
  t('toolbox.cronJul'), t('toolbox.cronAug'), t('toolbox.cronSep'),
  t('toolbox.cronOct'), t('toolbox.cronNov'), t('toolbox.cronDec')
]
// Quartz weekday: 1=Sun ... 7=Sat. UI display index = value - 1.
const weekdayNames = () => [
  t('toolbox.cronSun'), t('toolbox.cronMon'), t('toolbox.cronTue'),
  t('toolbox.cronWed'), t('toolbox.cronThu'), t('toolbox.cronFri'), t('toolbox.cronSat')
]

const fieldDefs = computed(() => [
  { label: t('toolbox.cronSecond'), min: 0, max: 59, values: genValues(0, 59, null) },
  { label: t('toolbox.cronMinute'), min: 0, max: 59, values: genValues(0, 59, null) },
  { label: t('toolbox.cronHour'), min: 0, max: 23, values: genValues(0, 23, null) },
  { label: t('toolbox.cronDay'), min: 1, max: 31, values: genValues(1, 31, null) },
  { label: t('toolbox.cronMonth'), min: 1, max: 12, values: genValues(1, 12, monthNames()) },
  { label: t('toolbox.cronWeekday'), min: 1, max: 7, values: genValues(1, 7, weekdayNames()) },
])

function genValues(min, max, names) {
  const arr = []
  for (let i = min; i <= max; i++) {
    arr.push({ val: i, display: names ? names[i - min] : String(i) })
  }
  return arr
}

function intervalOptions(field) {
  const opts = []
  for (let i = 2; i <= Math.min(field.max - field.min + 1, 30); i++) opts.push(i)
  return opts
}

// Presets - Quartz 6-field
const presets = computed(() => [
  { label: t('toolbox.cronEveryMin'), value: '0 * * * * ?' },
  { label: t('toolbox.cronEvery5Min'), value: '0 */5 * * * ?' },
  { label: t('toolbox.cronEvery30Min'), value: '0 */30 * * * ?' },
  { label: t('toolbox.cronEveryHour'), value: '0 0 * * * ?' },
  { label: t('toolbox.cronEveryDay2am'), value: '0 0 2 * * ?' },
  { label: t('toolbox.cronWeekday9am'), value: '0 0 9 ? * 2-6' },
  { label: t('toolbox.cronEveryWeek'), value: '0 0 0 ? * 1' },
  { label: t('toolbox.cronEveryMonth'), value: '0 0 0 1 * ?' },
  { label: t('toolbox.cron1st15th'), value: '0 0 0 1,15 * ?' },
  { label: t('toolbox.cronMonFri'), value: '0 0 0 ? * 2,6' },
])

// Parse a cron field into a sorted list of values. '?' returns empty list.
function parseField(field, min, max) {
  if (field === '?') return []
  const values = new Set()
  for (const part of field.split(',')) {
    const stepMatch = part.match(/^(.+)\/(\d+)$/)
    let range = stepMatch ? stepMatch[1] : part
    const step = stepMatch ? parseInt(stepMatch[2]) : 1
    if (range === '*') {
      for (let i = min; i <= max; i += step) values.add(i)
    } else if (range.includes('-')) {
      const [a, b] = range.split('-').map(Number)
      for (let i = a; i <= b; i += step) values.add(i)
    } else {
      values.add(parseInt(range))
    }
  }
  return [...values].sort((a, b) => a - b)
}

// Treat '*' and '?' as unconstrained for matching
function fieldToSet(field, min, max) {
  if (field === '*' || field === '?') return null
  return new Set(parseField(field, min, max))
}

function getStepValue(field) {
  const m = field.match(/^\*\/(\d+)$/)
  return m ? parseInt(m[1]) : null
}

// Build natural language description
function buildDescription(parts) {
  const [sec, min, hour, day, month, weekday] = parts
  const wdNames = weekdayNames()
  const mNames = monthNames()

  const secStep = getStepValue(sec)
  const minStep = getStepValue(min)
  const hourStep = getStepValue(hour)
  const dayFree = day === '*' || day === '?'
  const wkFree = weekday === '*' || weekday === '?'

  // Every second
  if (sec === '*' && min === '*' && hour === '*' && dayFree && month === '*' && wkFree) {
    return t('toolbox.cronDescEverySec')
  }
  // Every N seconds
  if (secStep && min === '*' && hour === '*' && dayFree && month === '*' && wkFree) {
    return t('toolbox.cronDescEveryNSec', { n: secStep })
  }
  // Every minute
  if (sec === '0' && min === '*' && hour === '*' && dayFree && month === '*' && wkFree) {
    return t('toolbox.cronDescEveryMin')
  }
  // Every N minutes
  if (sec === '0' && minStep && hour === '*' && dayFree && month === '*' && wkFree) {
    return t('toolbox.cronDescEveryNMin', { n: minStep })
  }
  // Every hour
  if (sec === '0' && min === '0' && hour === '*' && dayFree && month === '*' && wkFree) {
    return t('toolbox.cronEveryHour')
  }
  // Every N hours
  if (sec === '0' && min === '0' && hourStep && dayFree && month === '*' && wkFree) {
    return t('toolbox.cronDescEveryNHour', { n: hourStep })
  }

  // Composite description: time + date
  let timePart = ''
  const showSeconds = sec !== '0' && sec !== '*'
  if (min !== '*' && hour !== '*') {
    const hours = parseField(hour, 0, 23)
    const mins = parseField(min, 0, 59)
    const secs = sec === '*' ? null : parseField(sec, 0, 59)
    if (hours.length <= 3 && mins.length === 1 && (!secs || secs.length === 1)) {
      const s = secs ? secs[0] : 0
      timePart = hours.map(h =>
        showSeconds
          ? `${String(h).padStart(2, '0')}:${String(mins[0]).padStart(2, '0')}:${String(s).padStart(2, '0')}`
          : `${String(h).padStart(2, '0')}:${String(mins[0]).padStart(2, '0')}`
      ).join(', ')
    } else {
      const pieces = []
      pieces.push(t('toolbox.cronHour') + ' ' + hours.join(','))
      pieces.push(t('toolbox.cronMinute') + ' ' + mins.join(','))
      if (showSeconds && secs) pieces.push(t('toolbox.cronSecond') + ' ' + secs.join(','))
      timePart = pieces.join(' ')
    }
  } else if (hour !== '*') {
    const hours = parseField(hour, 0, 23)
    timePart = hours.map(h => `${String(h).padStart(2, '0')}:00`).join(', ')
  } else if (min !== '*' && !minStep) {
    const mins = parseField(min, 0, 59)
    timePart = t('toolbox.cronMinute') + ' ' + mins.join(', ')
  } else if (minStep) {
    timePart = t('toolbox.cronDescEveryNMin', { n: minStep })
  } else if (secStep) {
    timePart = t('toolbox.cronDescEveryNSec', { n: secStep })
  }

  let datePart = ''
  if (!wkFree && dayFree) {
    const wds = parseField(weekday, 1, 7)
    if (weekday === '2-6') {
      datePart = t('toolbox.cronDescWeekdays')
    } else {
      datePart = t('toolbox.cronDescOnWeekday', { days: wds.map(w => wdNames[w - 1]).join(', ') })
    }
  }
  if (!dayFree) {
    const days = parseField(day, 1, 31)
    datePart = t('toolbox.cronDescOnDay', { days: days.join(', ') })
  }
  let monthPart = ''
  if (month !== '*') {
    const months = parseField(month, 1, 12)
    monthPart = months.map(m => mNames[m - 1]).join(', ')
  }

  const segments = [monthPart, datePart, timePart].filter(Boolean)
  return segments.join(' ') || t('toolbox.cronDescCustom')
}

// Next execution times (Quartz 6-field). Outer loop iterates minutes; inner enumerates matching seconds.
function getNextRuns(parts, count = 5) {
  const sets = [
    fieldToSet(parts[0], 0, 59),
    fieldToSet(parts[1], 0, 59),
    fieldToSet(parts[2], 0, 23),
    fieldToSet(parts[3], 1, 31),
    fieldToSet(parts[4], 1, 12),
    fieldToSet(parts[5], 1, 7),
  ]
  const results = []
  const startTs = Date.now()
  const now = new Date()
  now.setMilliseconds(0)
  const startSec = now.getSeconds() + 1
  const d = new Date(now)
  d.setSeconds(0)
  const maxMinutes = 525600 // ≈ 1 year
  for (let i = 0; i < maxMinutes && results.length < count; i++) {
    if ((!sets[1] || sets[1].has(d.getMinutes())) &&
        (!sets[2] || sets[2].has(d.getHours())) &&
        (!sets[3] || sets[3].has(d.getDate())) &&
        (!sets[4] || sets[4].has(d.getMonth() + 1)) &&
        (!sets[5] || sets[5].has(d.getDay() + 1))) {
      const minSec = i === 0 ? startSec : 0
      let secCandidates
      if (sets[0]) {
        secCandidates = [...sets[0]].filter(s => s >= minSec).sort((a, b) => a - b)
      } else {
        secCandidates = []
        for (let s = minSec; s <= 59; s++) secCandidates.push(s)
      }
      for (const sec of secCandidates) {
        if (results.length >= count) break
        const t = new Date(d)
        t.setSeconds(sec)
        results.push({ time: t.toLocaleString(), relative: formatRelative(t.getTime() - startTs) })
      }
    }
    d.setMinutes(d.getMinutes() + 1)
  }
  return results
}

function formatRelative(ms) {
  if (ms < 0) return ''
  const minutes = Math.round(ms / 60000)
  if (minutes < 1) return t('toolbox.cronRelativeNow')
  if (minutes < 60) return t('toolbox.cronRelativeMin', { n: minutes })
  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    const remainMin = minutes % 60
    return remainMin > 0
      ? t('toolbox.cronRelativeHourMin', { h: hours, m: remainMin })
      : t('toolbox.cronRelativeHour', { n: hours })
  }
  const days = Math.floor(hours / 24)
  const remainHours = hours % 24
  return remainHours > 0
    ? t('toolbox.cronRelativeDayHour', { d: days, h: remainHours })
    : t('toolbox.cronRelativeDay', { n: days })
}

// Sync: editor → expression
function syncFromEditor() {
  if (syncFromInputLock) return
  syncFromEditorLock = true
  const defs = fieldDefs.value
  const parts = defs.map((_, idx) => {
    const mode = fieldModes[idx]
    if (mode === 'every') return '*'
    if (mode === 'none') return '?'
    if (mode === 'interval') return `*/${fieldIntervals[idx]}`
    if (mode === 'specific') {
      const vals = [...fieldSpecific[idx]].sort((a, b) => a - b)
      return vals.length > 0 ? vals.join(',') : '*'
    }
    return '*'
  })
  expr.value = parts.join(' ')
  syncFromEditorLock = false
}

// Sync: expression → editor
function syncFromInput(parts) {
  if (syncFromEditorLock) return
  syncFromInputLock = true
  const ranges = [[0, 59], [0, 59], [0, 23], [1, 31], [1, 12], [1, 7]]
  parts.forEach((field, idx) => {
    if (field === '?') {
      fieldModes[idx] = 'none'
    } else if (field === '*') {
      fieldModes[idx] = 'every'
    } else if (/^\*\/\d+$/.test(field)) {
      fieldModes[idx] = 'interval'
      fieldIntervals[idx] = parseInt(field.replace('*/', ''))
    } else {
      fieldModes[idx] = 'specific'
      const vals = parseField(field, ranges[idx][0], ranges[idx][1])
      fieldSpecific[idx] = new Set(vals)
    }
  })
  syncFromInputLock = false
}

function onModeChange(idx) {
  if (fieldModes[idx] === 'specific' && fieldSpecific[idx].size === 0) {
    fieldSpecific[idx] = new Set([fieldDefs.value[idx].min])
  }
  syncFromEditor()
}

function toggleSpecific(idx, val) {
  const s = fieldSpecific[idx]
  if (s.has(val)) s.delete(val)
  else s.add(val)
  fieldSpecific[idx] = new Set(s) // trigger reactivity
  syncFromEditor()
}

// Watch expression changes
watch(expr, (val) => {
  error.value = ''
  description.value = ''
  nextRuns.value = []
  const trimmed = val.trim()
  if (!trimmed) return
  const parts = trimmed.split(/\s+/)
  if (parts.length !== 6) { error.value = t('toolbox.cronInvalid'); return }
  // '?' only allowed in day-of-month (idx 3) and day-of-week (idx 5)
  for (let i = 0; i < parts.length; i++) {
    if (parts[i] === '?' && i !== 3 && i !== 5) {
      error.value = t('toolbox.cronInvalid')
      return
    }
  }
  try {
    syncFromInput(parts)
    description.value = buildDescription(parts)
    nextRuns.value = getNextRuns(parts)
  } catch (e) { error.value = e.message }
})
</script>
