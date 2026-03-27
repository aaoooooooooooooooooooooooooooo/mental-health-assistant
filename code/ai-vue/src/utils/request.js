import axios from "axios"
import router from '@/router'
import {ElMessage} from 'element-plus'

const service = axios.create({
    baseURL: '/api',
    timeout:5000
})

service.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token')
        if(token){
            config.headers['Authorization'] = 'Bearer ' + token
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

service.interceptors.response.use(
    (response) => {
        const { data } = response
        if(data.code === 401){
            localStorage.removeItem('token')
            localStorage.removeItem('userInfo')
            
            const currentPath = window.location.pathname
            if(!currentPath.includes('/auth/login')){
                ElMessage.error(data.msg ||'登录过期，请重新登录')
                router.push('/auth/login')
            }
        }
        return data
    },
    (error) => {
        return Promise.reject(error)
    }
)

export default service