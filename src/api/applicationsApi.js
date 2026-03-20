import axios from 'axios'

const applicationsApi = axios.create({
  baseURL: '/api/applications',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export default applicationsApi
