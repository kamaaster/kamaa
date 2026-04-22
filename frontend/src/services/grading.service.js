import axios from 'axios';
import config from '../config';

const API = config.API_URL;
const headers = (token) => ({ Authorization: `Bearer ${token}` });

export const assignGrade = (token, id, data) => axios.post(`${API}/api/grading/grade/${id}`, data, { headers: headers(token) });
export const certifyBatch = (token, id, data) => axios.post(`${API}/api/grading/certify/${id}`, data, { headers: headers(token) });
