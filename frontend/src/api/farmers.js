import apiClient from './client'

export const getAllFarmers = () => apiClient.get('/farmers')
export const getFarmerById = (id) => apiClient.get(`/farmers/${id}`)
export const registerFarmer = (data) => apiClient.post('/farmers/register', data)
