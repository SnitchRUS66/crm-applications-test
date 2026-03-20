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
    applicationsStatusFilter: '',
  },
  getters: {
    getField,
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

      return list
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
  },
  actions: {
    async fetchApplications({ commit }) {
      commit('SET_APPLICATIONS_LOADING_ERROR', null)
      commit('SET_APPLICATIONS_IS_LOADING', true)
      try {
        const { data } = await applicationsApi.get()

        commit('SET_APPLICATIONS', data)
      } catch (e) {
        const message =
          e.response?.data?.message ||
          e.message ||
          'Не удалось загрузить заявки'

        commit('SET_APPLICATIONS_LOADING_ERROR', message)
        commit('SET_APPLICATIONS', [])
      } finally {
        commit('SET_APPLICATIONS_IS_LOADING', false)
      }
    },
  },
})
