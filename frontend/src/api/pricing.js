import apiClient from './client'

export const getFloorPrice = (seasonId) => apiClient.get(`/pricing/floor/${seasonId}`)
export const getDeductionRates = (seasonId) => apiClient.get(`/pricing/deductions/${seasonId}`)
export const setFloorPrice = (data) => apiClient.post('/pricing/floor', data)
export const setDeductionRates = (data) => apiClient.post('/pricing/deductions', data)
