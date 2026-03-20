<template>
  <div
    class="modal fade show d-block"
    tabindex="-1"
    style="background-color: rgba(33, 37, 41, 0.66)"
    @click.self="onBackdropClick"
  >
    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable" @click.stop>
      <div class="modal-content shadow">
        <div class="modal-header">
          <h5 class="modal-title">
            Заявка № {{ application.id }}
          </h5>
          <button
            type="button"
            class="btn-close"
            :disabled="isSaving"
            @click="onClose"
          />
        </div>
        <form class="needs-validation" novalidate @submit.prevent="onSubmit">
          <div class="modal-body">
            <div v-if="formError" class="alert alert-danger py-2 mb-3">
              {{ formError }}
            </div>

            <div class="row mb-3">
              <label class="col-sm-4 col-form-label text-muted" for="detail-partnerName">
                Имя партнёра
              </label>
              <div class="col-sm-8">
                <input
                  id="detail-partnerName"
                  v-model.trim="form.partnerName"
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.partnerName }"
                  autocomplete="name"
                />
                <div v-if="errors.partnerName" class="invalid-feedback d-block">
                  {{ errors.partnerName }}
                </div>
              </div>
            </div>

            <div class="row mb-3">
              <label class="col-sm-4 col-form-label text-muted" for="detail-phone">
                Телефон
              </label>
              <div class="col-sm-8">
                <input
                  id="detail-phone"
                  :value="form.phone"
                  type="tel"
                  inputmode="tel"
                  class="form-control"
                  placeholder="+7 ___ ___-__-__"
                  :class="{ 'is-invalid': errors.phone }"
                  autocomplete="tel"
                  @input="onPhoneInput"
                />
                <div v-if="errors.phone" class="invalid-feedback d-block">
                  {{ errors.phone }}
                </div>
              </div>
            </div>

            <div class="row mb-3">
              <label class="col-sm-4 col-form-label text-muted" for="detail-city">
                Город
              </label>
              <div class="col-sm-8">
                <input
                  id="detail-city"
                  v-model.trim="form.city"
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.city }"
                  autocomplete="address-level2"
                />
                <div v-if="errors.city" class="invalid-feedback d-block">
                  {{ errors.city }}
                </div>
              </div>
            </div>

            <div class="row mb-3">
              <label class="col-sm-4 col-form-label text-muted" for="detail-status">
                Статус
              </label>
              <div class="col-sm-8">
                <select
                  id="detail-status"
                  v-model="form.status"
                  class="form-select"
                >
                  <option
                    v-for="opt in statusOptions"
                    :key="opt"
                    :value="opt"
                  >
                    {{ opt }}
                  </option>
                </select>
              </div>
            </div>

            <div class="row mb-3">
              <label class="col-sm-4 col-form-label text-muted" for="detail-comment">
                Комментарий
              </label>
              <div class="col-sm-8">
                <textarea
                  id="detail-comment"
                  v-model="form.comment"
                  class="form-control"
                  rows="3"
                />
              </div>
            </div>

            <div class="row mb-0">
              <div class="col-sm-4 text-muted small">Дата создания</div>
              <div class="col-sm-8">
                {{ formatDate(application.createdAt) }}
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              :disabled="isSaving"
              @click="onClose"
            >
              Закрыть
            </button>
            <button type="submit" class="btn btn-primary" :disabled="isSaving">
              <span
                v-if="isSaving"
                class="spinner-border spinner-border-sm me-2"
              />
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import formatDate from '@/utils/formatDate'
import {
  extractRuPhoneDigits,
  formatRuPhoneMask,
  normalizePhoneInputToMask,
} from '@/utils/phoneMask'

const STATUS_OPTIONS = ['новая', 'в работе', 'одобрена', 'отклонена']

export default {
  name: 'ApplicationDetailModal',
  props: {
    application: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      statusOptions: STATUS_OPTIONS,
      form: {
        partnerName: '',
        phone: '',
        city: '',
        status: 'новая',
        comment: '',
      },
      errors: {
        partnerName: '',
        phone: '',
        city: '',
      },
      formError: '',
      isSaving: false,
    }
  },
  watch: {
    application: {
      immediate: true,
      handler() {
        this.syncFormFromApplication()
        this.clearFieldErrors()
        this.formError = ''
      },
    },
  },
  mounted() {
    document.body.classList.add('modal-open')
    document.body.style.overflow = 'hidden'
    this._onKeydown = (e) => {
      if (e.key === 'Escape' && !this.isSaving) this.onClose()
    }
    document.addEventListener('keydown', this._onKeydown)
    this.$nextTick(() => {
      this.$el.focus()
    })
  },
  beforeDestroy() {
    document.removeEventListener('keydown', this._onKeydown)
    document.body.classList.remove('modal-open')
    document.body.style.overflow = ''
  },
  methods: {
    formatDate,
    onPhoneInput(e) {
      const el = e.target
      const formatted = normalizePhoneInputToMask(el.value)

      this.form.phone = formatted
      this.$nextTick(() => {
        const len = formatted.length

        el.setSelectionRange(len, len)
      })
    },
    syncFormFromApplication() {
      const a = this.application

      this.form = {
        partnerName: a.partnerName != null ? String(a.partnerName) : '',
        phone: normalizePhoneInputToMask(a.phone),
        city: a.city != null ? String(a.city) : '',
        status: STATUS_OPTIONS.includes(a.status) ? a.status : 'новая',
        comment: a.comment != null ? String(a.comment) : '',
      }
    },
    clearFieldErrors() {
      this.errors = { partnerName: '', phone: '', city: '' }
    },
    validate() {
      this.clearFieldErrors()
      let ok = true

      if (!this.form.partnerName.trim()) {
        this.errors.partnerName = 'Укажите имя партнёра'
        ok = false
      }
      const phoneDigits = extractRuPhoneDigits(this.form.phone)

      if (!phoneDigits.length) {
        this.errors.phone = 'Укажите телефон'
        ok = false
      } else if (phoneDigits.length !== 10) {
        this.errors.phone = 'Введите номер полностью в формате +7 XXX XXX-XX-XX'
        ok = false
      }
      if (!this.form.city.trim()) {
        this.errors.city = 'Укажите город'
        ok = false
      }

      return ok
    },
    async onSubmit() {
      this.formError = ''
      if (!this.validate()) return

      this.isSaving = true
      try {
        const payload = {
          id: this.application.id,
          partnerName: this.form.partnerName.trim(),
          phone: formatRuPhoneMask(extractRuPhoneDigits(this.form.phone)),
          city: this.form.city.trim(),
          status: this.form.status,
          comment: this.form.comment.trim(),
        }

        const data = await this.$store.dispatch('saveApplication', payload)

        this.$emit('saved', data)
        this.onClose()
      } catch (e) {
        this.formError =
          e.response?.data?.message ||
          e.message ||
          'Не удалось сохранить заявку'
      } finally {
        this.isSaving = false
      }
    },
    onBackdropClick() {
      if (!this.isSaving) this.onClose()
    },
    onClose() {
      if (this.isSaving) return
      this.$emit('close')
    },
  },
}
</script>
