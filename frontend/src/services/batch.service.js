import axios from 'axios';
import config from '../config';

const API = config.API_URL;
const headers = (token) => ({ Authorization: `Bearer ${token}` });

export const openBatch = (token, data) => axios.post(`${API}/api/batches/open`, data, { headers: headers(token) });
export const closeBatch = (token, id) => axios.post(`${API}/api/batches/${id}/close`, {}, { headers: headers(token) });
export const recordTransport = (token, id, data) => axios.post(`${API}/api/batches/${id}/transport`, data, { headers: headers(token) });
export const getAllBatches = (token, seasonID) => axios.get(`${API}/api/batches?seasonID=${seasonID}`, { headers: headers(token) });
export const getBatchByID = (token, id) => axios.get(`${API}/api/batches/${id}`, { headers: headers(token) });
export const getAvailableBatches = (token, seasonID) => axios.get(`${API}/api/batches/available?seasonID=${seasonID}`, { headers: headers(token) });
