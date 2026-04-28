import apiClient from './client'

export const assignGrade = (data) => apiClient.post('/grading/assign', data)
export const certifyBatch = (data) => apiClient.post('/grading/certify', data)
