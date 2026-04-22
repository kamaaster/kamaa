import axios from 'axios';
import config from '../config';

const API = config.API_URL;
const headers = (token) => ({ Authorization: `Bearer ${token}` });

export const confirmBatchArrival = (token, id, data) => axios.post(`${API}/api/processing/arrive/${id}`, data, { headers: headers(token) });
export const recordProcessingStage = (token, data) => axios.post(`${API}/api/processing/stage`, data, { headers: headers(token) });
export const getProcessingStages = (token, batchID) => axios.get(`${API}/api/processing/stages/${batchID}`, { headers: headers(token) });
