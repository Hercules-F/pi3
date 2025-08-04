import React, { useState, useEffect } from "react";
import "./styles/App.css";

import api from "./api";

// As importações que o ESLint avisou
import Header from "./components/Header";
import ProductsPage from "./pages/ProductsPage";
import LoginPage from "./pages/LoginPage";
import AdminPage from "./pages/AdminPage";
import UserPage from "./pages/UserPage";

function App() {
  // As variáveis de estado que o ESLint avisou
  const [screen, setScreen] = useState("home");
  const [userRole, setUserRole] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const response = await api.get("/products");
        setProducts(response.data.data.products);
      } catch (error) {
        console.error("Erro ao buscar produtos:", error);
      }

      const token = localStorage.getItem("token");
      const storedRole = localStorage.getItem("userRole");

      if (token && storedRole) {
        setUserRole(storedRole);
        setScreen(storedRole === "admin" ? "admin" : "user");
      }
      setLoading(false); // 'setLoading' é usado aqui
    };

    initializeApp();
  }, []);

  // A função que o ESLint avisou
  const handleLoginSuccess = (role, token) => {
    localStorage.setItem("userRole", role);
    localStorage.setItem("token", token);
    setUserRole(role);
    setScreen(role === "admin" ? "admin" : "user");
  };

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("token");
    setUserRole(null);
    setScreen("home");
  };

  if (loading) {
    return <div className="loading-screen">Carregando...</div>;
  }

  return (
    <div className="app">
      <Header
        onLoginClick={() => setScreen("login")}
        isLoggedIn={!!userRole} // Usa 'userRole'
        onLogout={handleLogout}
      />

      <main>
        {screen === "home" && ( // Usa 'screen'
          <ProductsPage
            onBuyClick={() => setScreen(userRole ? "user" : "login")} // Usa 'screen' e 'userRole'
            products={products}
          />
        )}
        {screen === "login" && ( // Usa 'screen'
          <LoginPage
            onLoginSuccess={handleLoginSuccess} // Usa 'handleLoginSuccess'
            onBack={() => setScreen("home")}
          />
        )}
        {screen === "admin" && userRole === "admin" && ( // Usa 'screen' e 'userRole'
          <AdminPage products={products} setProducts={setProducts} onLogout={handleLogout} />
        )}
        {screen === "user" && userRole === "user" && ( // Usa 'screen' e 'userRole'
          <UserPage products={products} onLogout={handleLogout} />
        )}
      </main>
    </div>
  );
}

export default App;