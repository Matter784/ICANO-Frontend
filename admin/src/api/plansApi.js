import client from './axiosClient';

export const plansApi = {
  list() {
    return client.get('/subscriptions/plans');
  },
  create(payload) {
    return client.post('/subscriptions/plans', payload);
  },
  remove(id) {
    return client.delete(`/subscriptions/plans/${id}`);
  },
};
