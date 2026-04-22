import axios from 'axios';
import config from '../config';

const API = config.API_URL;
const headers = (token) => ({ Authorization: `Bearer ${token}` });

export const recordLoan = (token, data) => axios.post(`${API}/api/loans`, data, { headers: headers(token) });
export const getFarmerLoans = (token, farmerID, seasonID) => axios.get(`${API}/api/loans/farmer/${farmerID}?seasonID=${seasonID}`, { headers: headers(token) });
export const getFarmerCreditLimit = (token, farmerID) => axios.get(`${API}/api/loans/credit/${farmerID}`, { headers: headers(token) });
export const getFarmerEarningsHistory = (token, farmerID) => axios.get(`${API}/api/loans/history/${farmerID}`, { headers: headers(token) });
