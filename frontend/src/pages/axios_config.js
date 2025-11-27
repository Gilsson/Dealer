import axios  from 'axios' 
import { toast } from 'sonner'
 
 
const options = { 
 baseURL: 'http://localhost:8000', 
 headers: { 
  'Content-Type': 'application/json'
 }, 
 withCredentials: true 
} 
 
export const userApi = axios.create(options)
userApi.interceptors.response.use( 
 response => response,
 async error => {
  const origRequest = error.config 
  console.log(error?.response?.status)
  if (error?.response?.status == 403 || error?.response?.status == 401 ) {
    window.location.href = '/';
} 
   
  throw error 
 } 
)