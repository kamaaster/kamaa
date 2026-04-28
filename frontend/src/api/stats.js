import apiClient from './client'

export const getCoopDailyStats = (seasonId) => apiClient.get(`/stats/daily/${seasonId}`)
export const getMonthlyStats = (seasonId) => apiClient.get(`/stats/monthly/${seasonId}`)
