import axios from 'axios';
import config from '../config';

const API = config.API_URL;
const headers = (token) => ({ Authorization: `Bearer ${token}` });

export const setFloorPrice = (token, data) => axios.post(`${API}/api/pricing/floor`, data, { headers: headers(token) });
export const setDeductionRates = (token, data) => axios.post(`${API}/api/pricing/deductions`, data, { headers: headers(token) });
export const getDeductionRates = (token, seasonID) => axios.get(`${API}/api/pricing/deductions/${seasonID}`, { headers: headers(token) });
export const getFloorPrice = (token, seasonID) => axios.get(`${API}/api/pricing/floor/${seasonID}`, { headers: headers(token) });
