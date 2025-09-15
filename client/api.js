import axios from "axios";

const API = axios.create({
  baseURL: "https://shopify-insights-app.onrender.com/api", 
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  console.log(req.headers.Authorization);
  
  return req;
});

export default API;
