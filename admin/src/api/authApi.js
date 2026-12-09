import client from './axiosClient';

export const authApi = {
  register(data) {
    return client.post('/auth/register', data);
  },
  login(data) {
    return client.post('/auth/login', data);
  },
  me() {
    return client.get('/auth/me');
  },
};
