import axios from 'axios';

const api = axios.create({
  // Conforme seu arquivo `server.js`, a API está na porta 3000 e usa o prefixo /api
  baseURL: 'http://localhost:3000/api', 
});

// Este 'interceptor' é a peça chave da segurança. Ele é executado
// antes de cada requisição e anexa automaticamente o token JWT
// no cabeçalho. É exatamente isso que seu `authMiddleware.js` no backend espera.
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;