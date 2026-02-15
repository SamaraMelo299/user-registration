import axios from 'axios'

const api = axios.create({
    baseURL: 'http://localhost:3000',
    headers: {
        'Content-Type': 'application/json'
    }
})

export const registerUser = async (userData) => {
    try {
        const response = await api.post('/users', userData)
        return response.data
    } catch (error) {
        throw error.response ? error.response.data : new Error('Network Error')
    }   
}

export default api
