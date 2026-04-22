import axios from 'axios';
import config from '../config';

const API = config.API_URL;
const headers = (token) => ({ Authorization: `Bearer ${token}` });

export const getFarmerEarningsStatement = (token, farmerID, seasonID) => axios.get(`${API}/api/settlement/statement/${farmerID}?seasonID=${seasonID}`, { headers: headers(token) });
