import apiClient from './client'

export const getFarmerEarningsStatement = (farmerId, seasonId) => 
  apiClient.get(`/settlement/${farmerId}/${seasonId}`)
export const getFarmerEarningsHistory = (farmerId) => 
  apiClient.get(`/settlement/history/${farmerId}`)
