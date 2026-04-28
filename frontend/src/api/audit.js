import apiClient from './client'

export const getFarmerAuditLog = (farmerId, seasonId) => 
  apiClient.get(`/audit/farmer/${farmerId}/${seasonId}`)
export const getHistoryForFarmer = (farmerId) => 
  apiClient.get(`/audit/farmer/${farmerId}`)
export const getHistoryForBatch = (batchId) => 
  apiClient.get(`/audit/batch/${batchId}`)
export const getHistoryForDelivery = (deliveryId) => 
  apiClient.get(`/audit/delivery/${deliveryId}`)
