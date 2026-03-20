<template>
  <div class="applications-filter mb-3">
    <div class="row g-3">
      <div class="col-md-4">
        <label class="form-label mb-1" for="applications-filter-search-input">
          Поиск
        </label>
        <input
          id="applications-filter-search-input"
          :value="localSearchQuery"
          type="search"
          class="form-control"
          placeholder="Имя партнёра или город (без учёта регистра)"
          autocomplete="off"
          @input="onSearchInput"
        />
      </div>

      <div class="col-md-4">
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
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
      </div>

      <div class="col-md-4">
        <label class="form-label mb-1" for="applications-filter-sort">
          Сортировка
        </label>
        <select
          id="applications-filter-sort"
          v-model="applicationsSortMode"
          class="form-select"
        >
          <option
            v-for="opt in sortOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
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

const SORT_OPTIONS = [
  { value: '', label: 'Не сортировать' },
  { value: 'dateDesc', label: 'По дате: сначала новые' },
  { value: 'dateAsc', label: 'По дате: сначала старые' },
  { value: 'nameAsc', label: 'По имени партнёра: А-Я' },
  { value: 'nameDesc', label: 'По имени партнёра: Я-А' },
]

export default {
  name: 'ApplicationsFilter',
  data: () => ({
    localSearchQuery: '',
    statusFilterOptions: STATUS_FILTER_OPTIONS,
    sortOptions: SORT_OPTIONS,
  }),
  computed: {
    ...mapFields(['applicationsStatusFilter', 'applicationsSortMode']),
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
