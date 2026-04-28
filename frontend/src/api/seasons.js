import apiClient from './client'

export const getAllSeasons = () => apiClient.get('/seasons')
export const getSeasonById = (id) => apiClient.get(`/seasons/${id}`)
export const startSeason = (data) => apiClient.post('/seasons/start', data)
export const closeSeason = (data) => apiClient.post('/seasons/close', data)
