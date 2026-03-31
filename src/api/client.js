import axios from "axios";

const client = axios.create({
  baseURL: "https://api.yourapp.com",
  timeout: 15000,
});

export default client;