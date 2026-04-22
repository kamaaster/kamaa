import axios from 'axios';
import config from '../config';

const API = config.API_URL;
const headers = (token) => ({ Authorization: `Bearer ${token}` });

export const registerFarmer = (token, data) => axios.post(`${API}/api/farmers/register`, data, { headers: headers(token) });
export const getFarmerByID = (token, id) => axios.get(`${API}/api/farmers/${id}`, { headers: headers(token) });
export const updateFarmDetails = (token, id, data) => axios.put(`${API}/api/farmers/${id}/farm`, data, { headers: headers(token) });
