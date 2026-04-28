import apiClient from './client'

export const getDeliveriesByBatch = (batchId) => apiClient.get(`/deliveries/batch/${batchId}`)
export const getTodayDeliveries = (batchId) => apiClient.get(`/deliveries/today/${batchId}`)
export const getDeliveriesByFarmer = (farmerId, seasonId) => 
  apiClient.get(`/deliveries/farmer/${farmerId}/${seasonId}`)
export const getBatchesByFarmer = (farmerId) => 
  apiClient.get(`/deliveries/mybatches/${farmerId}`)
export const recordDelivery = (data) => apiClient.post('/deliveries', data)
