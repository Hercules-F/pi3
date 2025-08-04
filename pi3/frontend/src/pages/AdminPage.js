import React, { useEffect, useState } from "react";
import "../styles/AdminPage.css";
import api from "../api"; // Importa a configuração da API

// 1. Recebe 'products' e 'setProducts' do App.js
function AdminPage({ products, setProducts }) {
  // 2. O estado de 'products' foi removido daqui
  const [categories, setCategories] = useState([]);
  const [sales, setSales] = useState([]);
  const [form, setForm] = useState({
    name: "",
    price: "",
    unit: "",
    image: "",
    stock: 0,
    categoryId: "" // Alterado para categoryId
  });
  const [categoryName, setCategoryName] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [activeMenu, setActiveMenu] = useState("produtos");
  const [productTab, setProductTab] = useState("cadastro");
  const [editingCategoryIndex, setEditingCategoryIndex] = useState(null);
  const [editingCategoryValue, setEditingCategoryValue] = useState("");
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [saleForm, setSaleForm] = useState({ productId: "", quantity: 1 });

  // 3. Este useEffect busca os dados do admin da API quando a página carrega
  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const categoriesRes = await api.get("/categories");
        const salesRes = await api.get("/sales");
        
        setCategories(categoriesRes.data.data.categories);
        setSales(salesRes.data.data.sales);
      } catch (error) {
        console.error("Erro ao carregar dados do admin:", error);
      }
    };
    fetchAdminData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm((prev) => ({ ...prev, image: reader.result }));
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.unit || !form.image || !form.categoryId) {
        alert("Por favor, preencha todos os campos do produto.");
        return;
    }
    
    try {
        const response = await api.post("/products", form);
        setProducts((prevProducts) => [...prevProducts, response.data.data.product]);
        alert("Produto cadastrado com sucesso!");
        setForm({ name: "", price: "", unit: "", image: "", stock: 0, categoryId: "" });
        setImagePreview(null);
    } catch (error) {
        alert(`Falha ao cadastrar o produto: ${error.response?.data?.message || error.message}`);
    }
  };

  // ✅ AQUI ESTÁ A FUNÇÃO QUE VOCÊ NÃO ESTAVA ACHANDO
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    const trimmedName = categoryName.trim();
    if (!trimmedName) return;

    try {
      const response = await api.post("/categories", { name: trimmedName });
      setCategories((prev) => [...prev, response.data.data.category]);
      setCategoryName("");
      alert("Categoria adicionada com sucesso!");
    } catch (error) {
      alert(`Falha ao adicionar categoria: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleCategoryEdit = (index) => {
    setEditingCategoryIndex(index);
    setEditingCategoryValue(categories[index].name);
  };

  const handleCategorySave = async (categoryId) => {
    const trimmed = editingCategoryValue.trim();
    if (!trimmed) return;

    try {
      const response = await api.patch(`/categories/${categoryId}`, { name: trimmed });
      const updatedCategory = response.data.data.category;
      setCategories(prev => prev.map(cat => cat.id === categoryId ? updatedCategory : cat));
      setEditingCategoryIndex(null);
      setEditingCategoryValue("");
    } catch (error) {
      alert(`Falha ao salvar categoria: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleCategoryDelete = async (categoryId) => {
    if (!window.confirm("Tem certeza que deseja excluir esta categoria?")) return;

    try {
      await api.delete(`/categories/${categoryId}`);
      setCategories(prev => prev.filter(cat => cat.id !== categoryId));
      alert("Categoria excluída com sucesso.");
    } catch (error) {
      alert(`Falha ao excluir categoria: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleSaleChange = (e) => {
    const { name, value } = e.target;
    setSaleForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaleSubmit = async (e) => {
    e.preventDefault();
    if (!saleForm.productId || !saleForm.quantity) {
        alert("Selecione um produto e a quantidade.");
        return;
    }

    try {
        await api.post("/orders", saleForm);
        const salesRes = await api.get("/sales");
        setSales(salesRes.data.data.sales);
        const productsRes = await api.get("/products");
        setProducts(productsRes.data.data.products);
        alert("Venda registrada com sucesso!");
        setSaleForm({ productId: "", quantity: 1 });
    } catch (error) {
        alert(`Falha na venda: ${error.response?.data?.message || error.message}`);
    }
  };

  // O restante do seu código (as funções 'render') continua abaixo.
  // Colei ele aqui para garantir que esteja tudo correto.

  const renderProdutos = () => (
    <>
      <div className="product-tabs">
        <button className={`tab-button ${productTab === "cadastro" ? "active" : ""}`} onClick={() => setProductTab("cadastro")}>Cadastro de Produtos</button>
        <button className={`tab-button ${productTab === "categorias" ? "active" : ""}`} onClick={() => setProductTab("categorias")}>Cadastro de Categorias</button>
      </div>
      {productTab === "cadastro" ? (
        <form className="admin-form" onSubmit={handleSubmitProduct}>
          <input name="name" placeholder="Nome do produto" value={form.name} onChange={handleChange} />
          <input name="price" type="number" step="0.01" placeholder="Preço" value={form.price} onChange={handleChange} />
          <input name="unit" placeholder="Unidade (kg, litro...)" value={form.unit} onChange={handleChange} />
          <input name="stock" type="number" placeholder="Estoque" value={form.stock} onChange={handleChange} />
          <select name="categoryId" value={form.categoryId} onChange={handleChange}>
            <option value="">Selecione a categoria</option>
            {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
          </select>
          <label className="image-upload-label">
            Escolher Imagem
            <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
          </label>
          {imagePreview && <img src={imagePreview} alt="preview" className="image-preview" />}
          <button type="submit">Cadastrar Produto</button>
        </form>
      ) : (
        <div className="categorias-container">
          <form className="admin-form" onSubmit={handleCategorySubmit}>
            <input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="Nova categoria" />
            <button type="submit">Adicionar</button>
          </form>
          {categories.map((cat, index) => (
            <div key={cat.id} className="categoria-item">
              {editingCategoryIndex === index ? (
                <>
                  <input value={editingCategoryValue} onChange={(e) => setEditingCategoryValue(e.target.value)} />
                  <button onClick={() => handleCategorySave(cat.id)}>Salvar</button>
                  <button onClick={() => setEditingCategoryIndex(null)}>Cancelar</button>
                </>
              ) : (
                <>
                  <span>{cat.name}</span>
                  <button onClick={() => handleCategoryEdit(index)}>Editar</button>
                  <button onClick={() => handleCategoryDelete(cat.id)}>Excluir</button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );

  const renderEstoque = () => (
    <div className="estoque-container">
      <h3>Estoque por Categoria</h3>
      {categories.map((cat) => (
        <div key={cat.id}>
          <button
            className={`categoria-btn ${expandedCategory === cat.name ? "selected" : ""}`}
            onClick={() => setExpandedCategory(prev => prev === cat.name ? null : cat.name)}
          >
            {cat.name}
          </button>
          {expandedCategory === cat.name && (
            <div className="estoque-list">
              {products.filter(p => p.categoryId === cat.id).map((p) => (
                <div key={p.id} className="estoque-item">
                  <img src={`http://localhost:3000${p.imageUrl}`} alt={p.name} className="estoque-thumb" />
                  <div>
                    <p><strong>Categoria:</strong> {cat.name}</p>
                    <p><strong>Produto:</strong> {p.name}</p>
                    <p><strong>Qtd:</strong> {p.stock} {p.unit}</p>
                    <p><strong>Preço:</strong> R$ {parseFloat(p.price).toFixed(2).replace('.', ',')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderVendas = () => (
    <div className="vendas-container">
      <h3>Registrar Venda</h3>
      <form className="admin-form" onSubmit={handleSaleSubmit}>
        <select name="productId" value={saleForm.productId} onChange={handleSaleChange}>
          <option value="">Selecione o produto</option>
          {products.filter(p => p.stock > 0).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} (Estoque: {p.stock})
            </option>
          ))}
        </select>
        <input
          name="quantity"
          type="number"
          min="1"
          value={saleForm.quantity}
          onChange={handleSaleChange}
          title="Informe a Quantidade do Produto"
        />
        <button type="submit">Registrar</button>
      </form>
      <h3>Histórico de Vendas</h3>
      {sales.length === 0 ? (
        <p>Nenhuma venda registrada.</p>
      ) : (
        <table className="sales-table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Produto</th>
              <th>Categoria</th>
              <th>Qtd</th>
              <th>Preço Unit.</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => (
              <tr key={sale.id}>
                <td>{new Date(sale.timestamp).toLocaleString()}</td>
                <td>{sale.productName}</td>
                <td>{sale.category}</td>
                <td>{sale.quantity} {sale.unit}</td>
                <td>R$ {sale.price.toFixed(2).replace('.', ',')}</td>
                <td>R$ {sale.total.toFixed(2).replace('.', ',')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  const renderContent = () => {
    switch (activeMenu) {
      case "produtos": return renderProdutos();
      case "estoque": return renderEstoque();
      case "vendas": return renderVendas();
      default: return null;
    }
  };

  return (
    <div className="admin-layout">
      <div className="admin-sidebar">
        <h3>Menu</h3>
        <nav className="sidebar-menu">
          <button className={`menu-item ${activeMenu === "produtos" ? "active" : ""}`} onClick={() => setActiveMenu("produtos")}>Produtos</button>
          <button className={`menu-item ${activeMenu === "estoque" ? "active" : ""}`} onClick={() => setActiveMenu("estoque")}>Estoque</button>
          <button className={`menu-item ${activeMenu === "vendas" ? "active" : ""}`} onClick={() => setActiveMenu("vendas")}>Vendas</button>
        </nav>
      </div>
      <div className="admin-main">
        <h2>Painel do Administrador</h2>
        {renderContent()}
      </div>
    </div>
  );
}

export default AdminPage;