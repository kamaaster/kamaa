import axios from 'axios';
import config from '../config';

const API = config.API_URL;
const headers = (token) => ({ Authorization: `Bearer ${token}` });

export const postCollectionSchedule = (token, data) => axios.post(`${API}/api/schedules`, data, { headers: headers(token) });
export const getCollectionSchedule = (token, id) => axios.get(`${API}/api/schedules/${id}`, { headers: headers(token) });
export const getAllSchedules = (token, seasonID) => axios.get(`${API}/api/schedules?seasonID=${seasonID}`, { headers: headers(token) });
