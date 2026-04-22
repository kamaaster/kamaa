import axios from 'axios';
import config from '../config';

const API = config.API_URL;
const headers = (token) => ({ Authorization: `Bearer ${token}` });

export const getCoopDailyStats = (token, seasonID) => axios.get(`${API}/api/stats/daily?seasonID=${seasonID}`, { headers: headers(token) });
export const getFarmerAuditTrail = (token, farmerID) => axios.get(`${API}/api/stats/farmer/${farmerID}/trail`, { headers: headers(token) });
