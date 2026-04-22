import axios from 'axios';
import config from '../config';

const API = config.API_URL;
const headers = (token) => ({ Authorization: `Bearer ${token}` });

export const recordDelivery = (token, data) => axios.post(`${API}/api/deliveries`, data, { headers: headers(token) });
export const getDeliveriesByBatch = (token, batchID) => axios.get(`${API}/api/deliveries/batch/${batchID}`, { headers: headers(token) });
export const getDeliveriesByFarmer = (token, farmerID, seasonID) => axios.get(`${API}/api/deliveries/farmer/${farmerID}?seasonID=${seasonID}`, { headers: headers(token) });
