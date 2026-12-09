import { javaClient } from "./axiosConfig";

export const tokensApi = {
  getTransactions(page = 0, size = 10) {
    return javaClient.get("/tokens", { params: { page, size } });
  },
};
