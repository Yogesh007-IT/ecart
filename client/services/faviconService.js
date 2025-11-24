import api from "./api";

export const getLatestFavicon = async () => {
    const res = await api.get("/favicons/");
    return res.data?.data;
};
