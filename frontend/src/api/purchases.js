import apiClient from './client'

export const getAvailableBatches = (seasonId) => apiClient.get(`/purchases/available/${seasonId}`)
export const getPurchasedBatches = () => apiClient.get('/purchases/history')
export const submitPurchaseOffer = (data) => apiClient.post('/purchases/offer', data)
export const triggerPayment = (batchId) => apiClient.post(`/purchases/payment/${batchId}`)
export const confirmDeliveryReceipt = (batchId) => apiClient.post(`/purchases/confirm/${batchId}`)
