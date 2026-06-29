import axios, { create } from "axios";

const api = await axios.create({
    baseURL: "https://infinetstream-api.azurewebsites.net",
})




export default api;