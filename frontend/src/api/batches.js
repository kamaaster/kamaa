import apiClient from './client'

export const getBatchesBySeason = (seasonId) => apiClient.get(`/batches/season/${seasonId}`)
export const getBatchesByFarmer = (farmerId) => apiClient.get(`/batches/farmer/${farmerId}`)
export const getBatchById = (batchId) => apiClient.get(`/batches/${batchId}`)
export const openBatch = (data) => apiClient.post('/batches/open', data)
export const closeBatch = (batchId) => apiClient.post(`/batches/close/${batchId}`)
