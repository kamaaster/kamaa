import apiClient from './client'

export const getAllSchedules = (seasonId) => apiClient.get(`/schedules/${seasonId}`)
export const postCollectionSchedule = (data) => apiClient.post('/schedules', data)
