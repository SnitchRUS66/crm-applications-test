<template>
  <div class="applications-filter mb-3">
    <label class="form-label mb-1" for="applications-filter-search-input">
      Поиск
    </label>
    <input
      id="applications-filter-search-input"
      :value="localSearchQuery"
      class="form-control"
      placeholder="Начните вводить…"
      autocomplete="off"
      @input="onSearchInput"
    />
    <div class="form-text">
      Имя партнёра или город (без учёта регистра)
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import debounce from 'lodash/debounce'

export default {
  name: 'ApplicationsFilter',
  data: () => ({
    localSearchQuery: '',
  }),
  computed: {
    ...mapState(['applicationsSearchQuery']),
  },
  created() {
    this.debouncedUpdateSearchQuary = debounce((value) => {
      this.$store.commit('updateField', {
        path: 'applicationsSearchQuery',
        value,
      })
    }, 400)
  },
  methods: {
    onSearchInput(event) {
      const value = event.target.value

      this.localSearchQuery = value
      this.debouncedSearchQuaryUpdate(value)
    },
  },
}
</script>
