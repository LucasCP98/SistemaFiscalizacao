import axios from 'axios'

const api = axios.create({
    baseURL: 'https://localhost:7161',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
})

export default api
