import axios from 'axios';
import config from '../config';

const API = config.API_URL;

export async function loginUser(username, password) {
  const response = await axios.post(`${API}/api/auth/login`, { username, password });
  return response.data;
}
