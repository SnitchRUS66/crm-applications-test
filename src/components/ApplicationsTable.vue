<template>
  <div class="applications-table">
    <div v-if="applicationsIsLoading" class="text-center py-5 text-muted">
      <div class="spinner-border spinner-border-sm me-2" />
      Загрузка заявок…
    </div>

    <div v-else-if="applicationsLoadingError" class="alert alert-danger mb-0">
      {{ applicationsLoadingError }}
    </div>

    <div v-else class="table-responsive shadow-sm rounded bg-white">
      <table class="table table-hover table-striped mb-0 align-middle">
        <thead class="table-light">
          <tr>
            <th class="text-nowrap">ID</th>
            <th>Имя партнёра</th>
            <th>Город</th>
            <th>Статус</th>
            <th>Дата создания</th>
          </tr>
        </thead>

        <tbody v-if="applications.length === 0">
          <tr>
            <td class="text-center text-muted py-4" colspan="5">
              Нет заявок
            </td>
          </tr>
        </tbody>

        <tbody v-else-if="filteredApplications.length === 0">
          <tr>
            <td class="text-center text-muted py-4" colspan="5">
              Ничего не найдено по текущим условиям
            </td>
          </tr>
        </tbody>

        <tbody v-else>
          <tr v-for="row in filteredApplicationsPageSlice.rows" :key="row.id">
            <td class="text-muted text-nowrap">{{ row.id }}</td>
            <td>{{ row.partnerName }}</td>
            <td>{{ row.city }}</td>
            <td>
              <span
                class="badge text-wrap fw-normal"
                :class="getBadgeClass(row.status)"
              >
                {{ row.status }}
              </span>
            </td>
            <td class="text-nowrap">{{ formatDate(row.createdAt) }}</td>
          </tr>
        </tbody>
      </table>

      <nav
        v-if="filteredApplications.length > 0"
        class="d-flex flex-wrap align-items-center justify-content-between gap-2 px-3 py-2 border-top bg-light rounded-bottom"
      >
        <div class="d-flex align-items-center gap-2">
          <label class="mb-0 small text-nowrap" for="applications-page-size">На странице</label>
          <select
            id="applications-page-size"
            class="form-select form-select-sm"
            style="width: auto; min-width: 4.5rem"
            :value="applicationsPageSize"
            @change="onPageSizeChange"
          >
            <option :value="5">5</option>
            <option :value="10">10</option>
          </select>
        </div>

        <span class="small text-muted text-nowrap">
          Страница {{ filteredApplicationsPageSlice.page }} из {{ filteredApplicationsPageSlice.totalPages }}
          <span class="text-body-secondary">({{ filteredApplicationsPageSlice.totalRows }})</span>
        </span>

        <div class="btn-group btn-group-sm">
          <button
            type="button"
            class="btn btn-outline-secondary"
            :disabled="filteredApplicationsPageSlice.page <= 1"
            @click="goToPage(filteredApplicationsPageSlice.page - 1)"
          >
            Назад
          </button>
          <button
            type="button"
            class="btn btn-outline-secondary"
            :disabled="filteredApplicationsPageSlice.page >= filteredApplicationsPageSlice.totalPages"
            @click="goToPage(filteredApplicationsPageSlice.page + 1)"
          >
            Вперёд
          </button>
        </div>
      </nav>
    </div>
  </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex'
import formatDate from '@/utils/formatDate'

export default {
  name: 'ApplicationsTable',
  computed: {
    ...mapState([
      'applications',
      'applicationsIsLoading',
      'applicationsLoadingError',
      'applicationsSearchQuery',
      'applicationsStatusFilter',
      'applicationsSortMode',
      'applicationsPage',
      'applicationsPageSize',
    ]),
    ...mapGetters([
      'filteredApplications',
      'filteredApplicationsPageSlice',
    ]),
    filterFingerprint() {
      return [
        this.applicationsSearchQuery,
        this.applicationsStatusFilter,
        this.applicationsSortMode,
      ].join('|')
    },
  },
  watch: {
    filterFingerprint() {
      this.$store.commit('SET_APPLICATIONS_PAGE', 1)
    },
  },
  methods: {
    formatDate,
    getBadgeClass(status) {
      const map = {
        'новая': 'text-bg-success',
        'в работе': 'text-bg-info',
        'одобрена': 'text-bg-primary',
        'отклонена': 'text-bg-danger',
      }
      return map[status] || 'text-bg-secondary'
    },
    goToPage(page) {
      this.$store.commit('SET_APPLICATIONS_PAGE', page)
    },
    onPageSizeChange(event) {
      this.$store.commit('SET_APPLICATIONS_PAGE_SIZE', event.target.value)
    },
  },
}
</script>
