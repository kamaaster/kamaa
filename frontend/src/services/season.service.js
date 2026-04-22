import axios from 'axios';
import config from '../config';

const API = config.API_URL;
const headers = (token) => ({ Authorization: `Bearer ${token}` });

export const startSeason = (token, data) => axios.post(`${API}/api/seasons/start`, data, { headers: headers(token) });
export const closeSeason = (token, id, data) => axios.post(`${API}/api/seasons/${id}/close`, data, { headers: headers(token) });
export const getAllSeasons = (token) => axios.get(`${API}/api/seasons`, { headers: headers(token) });
export const getSeasonByID = (token, id) => axios.get(`${API}/api/seasons/${id}`, { headers: headers(token) });
