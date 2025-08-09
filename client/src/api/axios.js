import axios from 'axios';



// Replace with your actual IP address and backend port
const API = axios.create({
  baseURL: 'http://172.20.10.4:8080/api', // ✅ ← NOT localhost!
  withCredentials: true,
});


export default API;


