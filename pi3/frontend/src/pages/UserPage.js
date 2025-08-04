// src/pages/UserPage.js
import React, { useState, useEffect } from "react";
import api from "../api";
import "../styles/UserPage.css";

function UserPage({ onLogout, products }) {
  const [purchases, setPurchases] = useState([]);

  useEffect(() => {
    // Busca o histórico de compras do usuário ao carregar a página
    const fetchPurchases = async () => {
      try {
        // Usa a rota que você já tem no seu orderRoutes.js
        const response = await api.get("/orders/my-orders");
        setPurchases(response.data.data.orders);
      } catch (error) {
        console.error("Erro ao buscar histórico:", error);
      }
    };
    fetchPurchases();
  }, []);

  // Função que realiza a compra direta, como o backend espera
  const handleBuyNow = async (productId) => {
    try {
      const response = await api.post("/orders", { productId, quantity: 1 });
      alert("Compra realizada com sucesso!");
      // Atualiza o histórico na tela com a nova compra
      setPurchases(prev => [response.data.data.order, ...prev]);
    } catch (error) {
      alert(`Erro ao comprar: ${error.response?.data?.message || error.message}`);
    }
  };

  return (
    <div className="user-container">
      <header className="user-header">
        <h2>Bem-vindo ao seu painel</h2>
        <button className="btn btn-logout" onClick={onLogout}>Sair</button>
      </header>

      <section className="user-section">
        <h3>Comprar Produtos</h3>
        <div className="products-list-user">
          {products.map(product => (
            <div key={product.id} className="product-item-user">
              <span>{product.name} - R$ {parseFloat(product.price).toFixed(2)}</span>
              <button className="btn" onClick={() => handleBuyNow(product.id)}>
                Comprar Agora
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="user-section">
        <h3>Meu Histórico de Compras</h3>
        {purchases.length > 0 ? (
          purchases.map(order => (
            <div key={order.id} className="purchase-card">
              <p><strong>Pedido realizado em:</strong> {new Date(order.createdAt).toLocaleString()}</p>
              <p><strong>Total da Compra:</strong> R$ {parseFloat(order.totalAmount).toFixed(2)}</p>
              {/* Aqui você pode adicionar mais detalhes dos itens se quiser */}
            </div>
          ))
        ) : (
          <p>Você ainda não realizou nenhuma compra.</p>
        )}
      </section>
    </div>
  );
}

export default UserPage;