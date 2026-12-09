import { pythonClient } from "./axiosConfig";

export const aiSearchApi = {
  getSearchHistory(page = 0, size = 200) {
    return pythonClient.get("/image-search", { params: { page, size } });
  },

  query(message) {
    return pythonClient.post("/image-search", { message });
  },

  getSearch(searchId) {
    return pythonClient.get(`/image-search/${searchId}`);
  },

  getSearchImages(searchId, page = 0, size = 25) {
    return pythonClient.get(`/image-search/${searchId}/images`, {
      params: { page, size },
    });
  },

  exportSearchImages(searchId) {
    return pythonClient.get(`/image-search/${searchId}/images/export`, {
      responseType: "blob",
    });
  },
};
