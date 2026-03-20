<template>
  <div class="applications-table">
    <div v-if="applicationsIsLoading" class="text-center py-5 text-muted" role="status">
      <div class="spinner-border spinner-border-sm me-2" aria-hidden="true" />
      Загрузка заявок…
    </div>

    <div v-else-if="applicationsLoadingError" class="alert alert-danger mb-0" role="alert">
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
          <tr v-for="row in filteredApplications" :key="row.id">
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
    </div>
  </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex'
import formatDate from '@/utils/formatDate'

export default {
  name: 'ApplicationsTable',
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
  },
  computed: {
    ...mapState([
      'applications',
      'applicationsIsLoading',
      'applicationsLoadingError',
    ]),
    ...mapGetters(['filteredApplications']),
  },
}
</script>
