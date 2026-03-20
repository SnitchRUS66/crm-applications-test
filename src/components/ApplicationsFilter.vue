<template>
  <div class="applications-filter mb-3">
    <div class="row g-3">
      <div class="col-md-6">
        <label class="form-label mb-1" for="applications-filter-search-input">
          Поиск
        </label>
        <input
          id="applications-filter-search-input"
          :value="localSearchQuery"
          type="search"
          class="form-control"
          placeholder="Начните вводить…"
          autocomplete="off"
          @input="onSearchInput"
        />
        <div class="form-text">
          Имя партнёра или город (без учёта регистра)
        </div>
      </div>
      <div class="col-md-6">
        <label class="form-label mb-1" for="applications-filter-status">
          Статус
        </label>
        <select
          id="applications-filter-status"
          v-model="applicationsStatusFilter"
          class="form-select"
        >
          <option
            v-for="opt in statusFilterOptions"
            :key="opt.value === '' ? 'все' : opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
        <div class="form-text">
          Показать заявки только с выбранным статусом
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import debounce from 'lodash/debounce'

const SEARCH_DEBOUNCE_MS = 400
const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'Все' },
  { value: 'новая', label: 'Новая' },
  { value: 'в работе', label: 'В работе' },
  { value: 'одобрена', label: 'Одобрена' },
  { value: 'отклонена', label: 'Отклонена' },
]

export default {
  name: 'ApplicationsFilter',
  data:() => ({
    localSearchQuery: '',
    statusFilterOptions: STATUS_FILTER_OPTIONS,
  }),
  computed: {
    ...mapFields(['applicationsStatusFilter']),
  },
  created() {
    this.debouncedUpdateSearchQuary = debounce((value) => {
      this.$store.commit('updateField', {
        path: 'applicationsSearchQuery',
        value,
      })
    }, SEARCH_DEBOUNCE_MS)
  },
  methods: {
    onSearchInput(event) {
      const value = event.target.value

      this.localSearchQuery = value
      this.debouncedUpdateSearchQuary(value)
    },
  },
}
</script>
