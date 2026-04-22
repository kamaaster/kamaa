import axios from 'axios';
import config from '../config';

const API = config.API_URL;
const headers = (token) => ({ Authorization: `Bearer ${token}` });

export const submitPurchaseOffer = (token, data) => axios.post(`${API}/api/purchases/offer`, data, { headers: headers(token) });
export const triggerPayment = (token, data) => axios.post(`${API}/api/purchases/payment`, data, { headers: headers(token) });
export const confirmDeliveryReceipt = (token, batchID) => axios.post(`${API}/api/purchases/confirm/${batchID}`, {}, { headers: headers(token) });
