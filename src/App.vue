<template>
  <div id="app" class="min-vh-100 bg-light p-4">
    <div class="container">
      <div class="d-flex align-items-center justify-content-between gap-3 mb-3">
        <h1 class="h4 mb-0">Заявки партнёров</h1>
        <button
          class="btn btn-primary btn-sm"
          :disabled="applicationsIsLoading"
          title="Обновить"
          @click="onRefreshClick"
        >
          Обновить
        </button>
      </div>
      <ApplicationsFilter />
      <ApplicationsTable class="mt-3" />
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'
import ApplicationsFilter from '@/components/ApplicationsFilter.vue'
import ApplicationsTable from '@/components/ApplicationsTable.vue'

export default {
  name: 'App',
  components: {
    ApplicationsFilter,
    ApplicationsTable
  },
  computed: {
    ...mapState(['applicationsIsLoading']),
  },
  created() {
    this.fetchApplications()
  },
  methods: {
    ...mapActions(['fetchApplications']),
    onRefreshClick() {
      this.fetchApplications()
    },
  },
}
</script>
