import Vue from 'vue'
import Vuex from 'vuex'
import { getField, updateField } from 'vuex-map-fields'
import applicationsApi from '@/api/applicationsApi'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    applications: [],
    applicationsIsLoading: false,
    applicationsLoadingError: null,
    applicationsSearchQuery: '',
    /* '' | 'новая' | 'в работе' | 'одобрена' | 'отклонена' */
    applicationsStatusFilter: '',
    /* '' | 'dateDesc' | 'dateAsc' | 'nameAsc' | 'nameDesc' */
    applicationsSortMode: '',
    applicationsPage: 1,
    applicationsPageSize: 10,
  },
  getters: {
    getField,
    filteredApplicationsPageSlice(state, getters) {
      const list = getters.filteredApplications
      const totalRows = list.length
      const pageSize = Math.max(1, Number(state.applicationsPageSize) || 10)
      const totalPages = Math.max(1, Math.ceil(totalRows / pageSize))
      const page = Math.min(Math.max(1, state.applicationsPage), totalPages)
      const startIndex = (page - 1) * pageSize

      return {
        rows: list.slice(startIndex, startIndex + pageSize),
        page,
        pageSize,
        totalRows,
        totalPages,
      }
    },
    filteredApplications(state) {
      let list = state.applications || []

      // Поиск по строке
      const query = (state.applicationsSearchQuery || '').trim().toLowerCase()

      if (query) {
        list = list.filter((a) => {
          const name = String(a.partnerName || '').toLowerCase()
          const city = String(a.city || '').toLowerCase()

          return name.includes(query) || city.includes(query)
        })
      }

      // Фильтр по статусу
      const status = (state.applicationsStatusFilter || '').trim()

      if (status) {
        list = list.filter((a) => String(a.status || '') === status)
      }

      // Сортировка
      const sortMode = state.applicationsSortMode

      if (!sortMode) return list

      const sortedList = [...list]

      sortedList.sort((a, b) => {
        if (sortMode === 'dateDesc' || sortMode === 'dateAsc') {
          const ta = new Date(a.createdAt).getTime()
          const tb = new Date(b.createdAt).getTime()
          const da = Number.isNaN(ta) ? 0 : ta
          const db = Number.isNaN(tb) ? 0 : tb
          let cmp = da - db

          if (sortMode === 'dateDesc') cmp = -cmp

          return cmp
        }

        if (sortMode === 'nameAsc' || sortMode === 'nameDesc') {
          const na = String(a.partnerName || '')
          const nb = String(b.partnerName || '')
          let cmp = na.localeCompare(nb, 'ru', { sensitivity: 'base' })

          if (sortMode === 'nameDesc') cmp = -cmp

          return cmp
        }

        return 0
      })

      return sortedList
    },
  },
  mutations: {
    updateField,
    SET_APPLICATIONS(state, list) {
      state.applications = Array.isArray(list) ? list : []
    },
    SET_APPLICATIONS_IS_LOADING(state, value) {
      state.applicationsIsLoading = Boolean(value)
    },
    SET_APPLICATIONS_LOADING_ERROR(state, message) {
      state.applicationsLoadingError = message == null ? null : String(message)
    },
    SET_APPLICATIONS_PAGE(state, value) {
      const p = parseInt(value, 10)

      state.applicationsPage = Number.isNaN(p) || p < 1 ? 1 : p
    },
    SET_APPLICATIONS_PAGE_SIZE(state, value) {
      const ps = parseInt(value, 10)

      state.applicationsPageSize = ps === 5 || ps === 10 ? ps : 10
      state.applicationsPage = 1
    },
    UPDATE_APPLICATION(state, item) {
      if (!item || item.id == null) return

      const id = Number(item.id)
      const application = state.applications.find((a) => a.id === id)

      if (!application) return

      Object.assign(application, item)
    },
  },
  actions: {
    async fetchApplications({ commit }) {
      commit('SET_APPLICATIONS_LOADING_ERROR', null)
      commit('SET_APPLICATIONS_IS_LOADING', true)
      try {
        const { data } = await applicationsApi.get('')

        commit('SET_APPLICATIONS', data)
        commit('SET_APPLICATIONS_PAGE', 1)
      } catch (e) {
        const message =
          e.response?.data?.message ||
          e.message ||
          'Не удалось загрузить заявки'

        commit('SET_APPLICATIONS_LOADING_ERROR', message)
        commit('SET_APPLICATIONS', [])
        commit('SET_APPLICATIONS_PAGE', 1)
      } finally {
        commit('SET_APPLICATIONS_IS_LOADING', false)
      }
    },
    async saveApplication({ commit }, payload) {
      const { data, status } = await applicationsApi.post('', payload)

      if (status !== 200) {
        throw new Error(data?.message || 'Не удалось сохранить заявку')
      }

      commit('UPDATE_APPLICATION', data)

      return data
    },
  },
})
