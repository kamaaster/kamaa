import apiClient from './client'

export const getProcessingStages = (batchId) => apiClient.get(`/processing/${batchId}`)
export const recordProcessingStage = (data) => apiClient.post('/processing', data)
