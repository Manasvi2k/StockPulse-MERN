import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  Truck,
  History,
  AlertTriangle,
  Search,
  Plus,
  TrendingUp,
  Wallet,
  Bell,
  X,
  Menu,
  Boxes,
} from "lucide-react";
import "./App.css";

const sampleProducts = [
  {
    id: 1,
    name: "Wireless Keyboard",
    sku: "ELEC-001",
    category: "Electronics",
    price: 1499,
    quantity: 45,
    minStock: 10,
  },
  {
    id: 2,
    name: "Bluetooth Headphones",
    sku: "ELEC-002",
    category: "Electronics",
    price: 2499,
    quantity: 8,
    minStock: 10,
  },
  {
    id: 3,
    name: "Cotton T-Shirt",
    sku: "FASH-001",
    category: "Fashion",
    price: 599,
    quantity: 120,
    minStock: 20,
  },
  {
    id: 4,
    name: "Office Notebook",
    sku: "STAT-001",
    category: "Stationery",
    price: 199,
    quantity: 5,
    minStock: 15,
  },
];

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Products", icon: Package },
  { name: "Stock Movements", icon: ArrowLeftRight },
  { name: "Suppliers", icon: Truck },
  { name: "Inventory History", icon: History },
  { name: "Low Stock Alerts", icon: AlertTriangle },
];
const emptyProduct = {
  name: "",
  sku: "",
  category: "",
  price: "",
  quantity: "",
  minStock: "",
};

function App() {
  const [products, setProducts] = useState(sampleProducts);
  const [activePage, setActivePage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [newProduct, setNewProduct] = useState(emptyProduct);

  const totalProducts = products.length;

  const totalUnits = products.reduce(
    (sum, product) => sum + product.quantity,
    0
  );
  const inventoryValue = products.reduce(
    (sum, product) =>
      sum + product.price * product.quantity,
    0
  );

  const lowStock = products.filter(
    (product) => product.quantity <= product.minStock
  );

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.sku.toLowerCase().includes(search.toLowerCase());

    const matchesPage =
      activePage !== "Low Stock Alerts" ||
      product.quantity <= product.minStock;

    return matchesSearch && matchesPage;
  });

  const currency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  function addProduct(event) {
    event.preventDefault();

    const product = {
      id: Date.now(),
      name: newProduct.name.trim(),
      sku: newProduct.sku.trim().toUpperCase(),
      category: newProduct.category.trim(),
      price: Number(newProduct.price),
      quantity: Number(newProduct.quantity),
      minStock: Number(newProduct.minStock),
    };
    if (!product.name || !product.sku || !product.category) {
      alert("Please complete all product details.");
      return;
    }

    if (
      products.some(
        (p) => p.sku.toUpperCase() === product.sku
      )
    ) {
      alert("A product with this SKU already exists.");
      return;
    }

    if (
      !Number.isFinite(product.price) ||
      product.price < 0 ||
      !Number.isSafeInteger(product.quantity) ||
      product.quantity < 0 ||
      !Number.isSafeInteger(product.minStock) ||
      product.minStock < 0
    ) {
      alert("Enter valid prices and whole-number quantities.");
      return;
    }

    setProducts((previous) => [...previous, product]);
    setNewProduct(emptyProduct);
    setShowModal(false);
  }
  const stats = [
    {
      title: "Total Products",
      value: totalProducts,
      icon: Package,
      color: "purple",
      description: "Products in your catalog",
    },
    {
      title: "Inventory Value",
      value: currency(inventoryValue),
      icon: Wallet,
      color: "blue",
      description: "Based on selling prices",
    },
    {
      title: "Available Units",
      value: totalUnits,
      icon: TrendingUp,
      color: "green",
      description: "Units currently in stock",
    },
    {
      title: "Low Stock Alerts",
      value: lowStock.length,
      icon: AlertTriangle,
      color: "orange",
      description: "Products needing attention",
    },
  ];

  return (
    <div className="app">
      {/* SIDEBAR */}
      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="logo">
          <div className="logo-symbol">
            <Boxes size={26} />
          </div>

          <div>
            <h2>StockPulse</h2>
            <small>INVENTORY INTELLIGENCE</small>
          </div>
        </div>

        <div className="workspace-box">
          <div className="workspace-avatar">S</div>

          <div>
            <strong>StockPulse Workspace</strong>
            <small>Business Account</small>
          </div>
        </div>
        <p className="menu-heading">WORKSPACE</p>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={
                  activePage === item.name
                    ? "nav-link active"
                    : "nav-link"
                }
                onClick={() => {
                  setActivePage(item.name);
                  setSearch("");
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-box">
            <TrendingUp size={25} />
            <h4>Manage smarter</h4>
            <p>
              Monitor your inventory and make better
              business decisions.
            </p>
          </div>
          <div className="profile">
            <div className="profile-avatar">SP</div>

            <div>
              <strong>Store Admin</strong>
              <small>Administrator</small>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="main">
        {/* TOPBAR */}
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="menu-toggle"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle menu"
            >
              <Menu size={22} />
            </button>

            Workspace <span>/</span>
            <strong>{activePage}</strong>
          </div>
          <div className="top-right">
            <span className="live-status">
              <span className="live-dot"></span>
              Demo mode
            </span>

            <button
              className="notification"
              onClick={() => setActivePage("Low Stock Alerts")}
              aria-label="View alerts"
            >
              <Bell size={20} />
            </button>

            <div className="profile-avatar">SP</div>
          </div>
        </header>

        {/* DASHBOARD CONTENT */}
        <main className="content">
          <div className="page-header">
            <div>
              <span className="eyebrow">
                ✦ INVENTORY OVERVIEW
              </span>

              <h1>
                {activePage === "Dashboard"
                  ? "Welcome back, Admin 👋"
                  : activePage}
              </h1>
              <p>
                Here's what's happening with your inventory.
              </p>
            </div>

            <button
              className="primary-btn"
              onClick={() => setShowModal(true)}
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>

          {/* STAT CARDS */}
          <div className="stats-grid">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div className="stat-card" key={stat.title}>
                  <div className="stat-header">
                    <span>{stat.title}</span>

                    <div className={`stat-icon ${stat.color}`}>
                      <Icon size={22} />
                    </div>
                  </div>
                  <h2>{stat.value}</h2>
                  <p>{stat.description}</p>
                </div>
              );
            })}
          </div>

          {/* ALERT BANNER */}
          {lowStock.length > 0 && (
            <div className="alert-banner">
              <AlertTriangle size={24} />

              <div>
                <strong>Inventory attention required</strong>
                <p>
                  {lowStock.length} products have reached
                  their low-stock threshold.
                </p>
              </div>

              <button
                onClick={() => setActivePage("Low Stock Alerts")}
              >
                View alerts
              </button>
            </div>
          )}

          {/* PRODUCTS */}
          <section className="products-card">
            <div className="section-header">
              <div>
                <h3>
                  {activePage === "Low Stock Alerts"
                    ? "Products to Restock"
                    : "Inventory Overview"}
                </h3>

                <p>
                  View and monitor your available products
                </p>
              </div>

              <div className="search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search product or SKU..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>PRODUCT</th>
                    <th>SKU</th>
                    <th>CATEGORY</th>
                    <th>QUANTITY</th>
                    <th>PRICE</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => {
                    const isLow =
                      product.quantity <= product.minStock;

                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="product-cell">
                            <div className="product-avatar">
                              {product.name.charAt(0)}
                            </div>

                            <strong>{product.name}</strong>
                          </div>
                        </td>

                        <td>{product.sku}</td>
                        <td>{product.category}</td>
                        <td>{product.quantity} units</td>
                        <td>{currency(product.price)}</td>

                        <td>
                          <span
                            className={
                              isLow
                                ? "badge low"
                                : "badge healthy"
                            }
                          >
                            {product.quantity === 0
                              ? "Out of Stock"
                              : isLow
                              ? "Low Stock"
                              : "In Stock"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredProducts.length === 0 && (
                <p className="empty-state">
                  No matching products found.
                </p>
              )}
            </div>
            </section>

          <footer>
            © StockPulse | Smart Inventory Management
          </footer>
        </main>
      </div>

      {/* ADD PRODUCT MODAL */}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Add new product"
          >
            <div className="modal-header">
              <div>
                <h2>Add New Product</h2>
                <p>Enter your product information below.</p>
              </div>

              <button
                className="close-btn"
                onClick={() => setShowModal(false)}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={addProduct}>
              <div className="form-grid">
                {[
                  ["name", "Product Name", "text"],
                  ["sku", "SKU", "text"],
                  ["category", "Category", "text"],
                  ["price", "Selling Price (₹)", "number"],
                  ["quantity", "Opening Quantity", "number"],
                  ["minStock", "Low Stock Threshold", "number"],
                ].map(([field, label, type]) => (
                  <label key={field}>
                    {label}

                    <input
                      required
                      type={type}
                      min={type === "number" ? "0" : undefined}
                      step={
                        field === "price"
                          ? "0.01"
                          : type === "number"
                          ? "1"
                          : undefined
                      }
                      value={newProduct[field]}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          [field]: e.target.value,
                        })
                      }
                    />
                  </label>
                  ))}
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-btn">
                  <Plus size={17} />
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;