import apiClient from './client'

export const getFarmerLoans = (farmerId, seasonId) => 
  apiClient.get(`/loans/${farmerId}/${seasonId}`)
export const getFarmerCreditLimit = (farmerId) => 
  apiClient.get(`/loans/limit/${farmerId}`)
export const recordLoan = (data) => apiClient.post('/loans', data)
