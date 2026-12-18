import { useEffect, useState } from "react";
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
  Pencil,
  Trash2,
  Download,
  ClipboardList,
} from "lucide-react";
import "./App.css";
import AuthScreen from "./AuthScreen";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

async function fetchApiData(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, credentials: "include" });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "Unable to connect to the StockPulse server. Check that the backend is running and try again.",
      { cause: error }
    );
  }

  let result;

  try {
    result = await response.json();
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error("The StockPulse server returned an invalid response.", {
      cause: error,
    });
  }

  if (!response.ok || !result.success) {
    const error = new Error(
      result.message || `The request failed with status ${response.status}.`
    );
    error.status = response.status;
    throw error;
  }

  return result.data;
}

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Products", icon: Package },
  { name: "Stock Movements", icon: ArrowLeftRight },
  { name: "Suppliers", icon: Truck },
  { name: "Inventory History", icon: History },
  { name: "Low Stock Alerts", icon: AlertTriangle },
  { name: "Inventory Reports", icon: TrendingUp },
  { name: "Purchase Orders", icon: ClipboardList },
];
const emptyProduct = {
  name: "",
  sku: "",
  category: "",
  price: "",
  quantity: "",
  minStock: "",
};

const emptyStockMovement = {
  type: "IN",
  quantity: "",
  note: "",
};

const emptyProductUpdate = {
  name: "",
  sku: "",
  category: "",
  price: "",
  minStock: "",
};

const emptySupplier = {
  name: "",
  contactPerson: "",
  email: "",
  phone: "",
  address: "",
};

const emptyPurchaseOrder = {
  supplier: "",
  items: [{ product: "", quantity: "" }],
};

function App() {
  const [user, setUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [sessionError, setSessionError] = useState("");
  const [products, setProducts] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [history, setHistory] = useState([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [historyReloadKey, setHistoryReloadKey] = useState(0);
  const [inventoryReport, setInventoryReport] = useState(null);
  const [isInventoryReportLoading, setIsInventoryReportLoading] = useState(false);
  const [inventoryReportError, setInventoryReportError] = useState("");
  const [reportDates, setReportDates] = useState({
    startDate: "",
    endDate: "",
  });
  const [appliedReportDates, setAppliedReportDates] = useState({
    startDate: "",
    endDate: "",
  });
  const [reportReloadKey, setReportReloadKey] = useState(0);
  const [alerts, setAlerts] = useState([]);
  const [isAlertsLoading, setIsAlertsLoading] = useState(false);
  const [alertsError, setAlertsError] = useState("");
  const [alertsReloadKey, setAlertsReloadKey] = useState(0);
  const [suppliers, setSuppliers] = useState([]);
  const [isSuppliersLoading, setIsSuppliersLoading] = useState(false);
  const [suppliersError, setSuppliersError] = useState("");
  const [suppliersReloadKey, setSuppliersReloadKey] = useState(0);
  const [activePage, setActivePage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [newProduct, setNewProduct] = useState(emptyProduct);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [editedProduct, setEditedProduct] = useState(emptyProductUpdate);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");
  const [deletingProductId, setDeletingProductId] = useState(null);
  const [productActionError, setProductActionError] = useState("");
  const [stockProduct, setStockProduct] = useState(null);
  const [stockMovement, setStockMovement] = useState(emptyStockMovement);
  const [isUpdatingStock, setIsUpdatingStock] = useState(false);
  const [stockError, setStockError] = useState("");
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [newSupplier, setNewSupplier] = useState(emptySupplier);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [isSubmittingSupplier, setIsSubmittingSupplier] = useState(false);
  const [supplierFormError, setSupplierFormError] = useState("");
  const [deletingSupplierId, setDeletingSupplierId] = useState(null);
  const [supplierActionError, setSupplierActionError] = useState("");
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [isPurchaseOrdersLoading, setIsPurchaseOrdersLoading] = useState(false);
  const [purchaseOrdersError, setPurchaseOrdersError] = useState("");
  const [purchaseOrdersReloadKey, setPurchaseOrdersReloadKey] = useState(0);
  const [showPurchaseOrderForm, setShowPurchaseOrderForm] = useState(false);
  const [newPurchaseOrder, setNewPurchaseOrder] = useState(emptyPurchaseOrder);
  const [purchaseOrderFormError, setPurchaseOrderFormError] = useState("");
  const [isSubmittingPurchaseOrder, setIsSubmittingPurchaseOrder] = useState(false);
  const [updatingPurchaseOrderId, setUpdatingPurchaseOrderId] = useState(null);
  const [purchaseOrderActionError, setPurchaseOrderActionError] = useState("");
  const [selectedPurchaseOrderId, setSelectedPurchaseOrderId] = useState(null);

  useEffect(() => {
    let active = true;
    fetchApiData("/auth/me")
      .then((sessionUser) => { if (active) setUser(sessionUser); })
      .catch((error) => { if (active && error.status !== 401) setSessionError(error.message); })
      .finally(() => { if (active) setIsCheckingSession(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    const controller = new AbortController();

    async function loadDashboardData() {
      setIsLoading(true);
      setLoadError("");

      try {
        const [productData, dashboardData] = await Promise.all([
          fetchApiData("/products", { signal: controller.signal }),
          fetchApiData("/dashboard", { signal: controller.signal }),
        ]);

        if (!Array.isArray(productData)) {
          throw new Error("The StockPulse server returned invalid product data.");
        }

        setProducts(productData);
        setDashboard(dashboardData);
      } catch (error) {
        if (error.name !== "AbortError") {
          setLoadError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboardData();

    return () => controller.abort();
  }, [user, reloadKey]);

  useEffect(() => {
    if (!user) return undefined;
    if (activePage !== "Inventory History") {
      return undefined;
    }

    const controller = new AbortController();

    async function loadHistory() {
      setIsHistoryLoading(true);
      setHistoryError("");

      try {
        const historyData = await fetchApiData("/history", {
          signal: controller.signal,
        });

        if (!Array.isArray(historyData)) {
          throw new Error("The StockPulse server returned invalid history data.");
        }

        setHistory(
          historyData.sort((a, b) => {
            const dateA = Date.parse(a.createdAt);
            const dateB = Date.parse(b.createdAt);

              if (!Number.isFinite(dateA) && !Number.isFinite(dateB)) return 0;
              if (!Number.isFinite(dateA)) return 1;
              if (!Number.isFinite(dateB)) return -1;
            return dateB - dateA;
          })
        );
      } catch (error) {
        if (error.name !== "AbortError") {
          setHistoryError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsHistoryLoading(false);
        }
      }
    }

    loadHistory();

    return () => controller.abort();
  }, [activePage, historyReloadKey, user]);

  useEffect(() => {
    if (!user) return undefined;
    if (activePage !== "Inventory Reports") {
      return undefined;
    }

    const controller = new AbortController();

    async function loadInventoryReport() {
      setIsInventoryReportLoading(true);
      setInventoryReportError("");

      try {
        const params = new URLSearchParams();
        if (appliedReportDates.startDate) {
          params.set("startDate", appliedReportDates.startDate);
        }
        if (appliedReportDates.endDate) {
          params.set("endDate", appliedReportDates.endDate);
        }

        const query = params.toString();
        const reportData = await fetchApiData(
          `/reports${query ? `?${query}` : ""}`,
          { signal: controller.signal }
        );

        if (
          !reportData ||
          !Array.isArray(reportData.products) ||
          !reportData.movementSummary
        ) {
          throw new Error("The StockPulse server returned invalid report data.");
        }

        setInventoryReport(reportData);
      } catch (error) {
        if (error.name !== "AbortError") {
          setInventoryReportError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsInventoryReportLoading(false);
        }
      }
    }

    loadInventoryReport();

    return () => controller.abort();
  }, [activePage, appliedReportDates, reportReloadKey, user]);

  useEffect(() => {
    if (!user) return undefined;
    if (activePage !== "Low Stock Alerts") {
      return undefined;
    }

    const controller = new AbortController();

    async function loadAlerts() {
      setIsAlertsLoading(true);
      setAlertsError("");

      try {
        const alertData = await fetchApiData("/alerts", {
          signal: controller.signal,
        });

        if (!Array.isArray(alertData)) {
          throw new Error("The StockPulse server returned invalid alert data.");
        }

        setAlerts(
          alertData.filter(
            (product) => product.quantity <= product.minStock
          )
        );
      } catch (error) {
        if (error.name !== "AbortError") {
          setAlertsError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsAlertsLoading(false);
        }
      }
    }

    loadAlerts();

    return () => controller.abort();
  }, [activePage, alertsReloadKey, user]);

  useEffect(() => {
    if (!user) return undefined;
    if (!["Suppliers", "Purchase Orders"].includes(activePage)) {
      return undefined;
    }

    const controller = new AbortController();

    async function loadSuppliers() {
      setIsSuppliersLoading(true);
      setSuppliersError("");

      try {
        const supplierData = await fetchApiData("/suppliers", {
          signal: controller.signal,
        });

        if (!Array.isArray(supplierData)) {
          throw new Error("The StockPulse server returned invalid supplier data.");
        }

        setSuppliers(supplierData);
      } catch (error) {
        if (error.name !== "AbortError") {
          setSuppliersError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSuppliersLoading(false);
        }
      }
    }

    loadSuppliers();

    return () => controller.abort();
  }, [activePage, suppliersReloadKey, user]);

  useEffect(() => {
    if (!user) return undefined;
    if (activePage !== "Purchase Orders") {
      return undefined;
    }

    const controller = new AbortController();

    async function loadPurchaseOrders() {
      setIsPurchaseOrdersLoading(true);
      setPurchaseOrdersError("");

      try {
        const orderData = await fetchApiData("/purchase-orders", {
          signal: controller.signal,
        });

        if (!Array.isArray(orderData)) {
          throw new Error("The StockPulse server returned invalid purchase order data.");
        }

        setPurchaseOrders(orderData);
      } catch (error) {
        if (error.name !== "AbortError") {
          setPurchaseOrdersError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsPurchaseOrdersLoading(false);
        }
      }
    }

    loadPurchaseOrders();

    return () => controller.abort();
  }, [activePage, purchaseOrdersReloadKey, user]);

  const handleLogout = async () => {
    try {
      await fetchApiData("/auth/logout", { method: "POST" });
      setUser(null);
    } catch (error) {
      setSessionError(error.message);
    }
  };

  const purchaseOrderTotal = newPurchaseOrder.items.reduce((total, item) => {
    const product = products.find((entry) => entry._id === item.product);
    const quantity = Number(item.quantity);
    return total + (product && Number.isSafeInteger(quantity) ? product.price * quantity : 0);
  }, 0);

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.sku.toLowerCase().includes(search.toLowerCase());

    const matchesPage =
      activePage !== "Low Stock Alerts" ||
      product.quantity <= product.minStock;

    return matchesSearch && matchesPage;
  });

  const filteredAlerts = alerts.filter((product) => {
    const query = search.toLowerCase();
    return (
      product.name.toLowerCase().includes(query) ||
      product.sku.toLowerCase().includes(query)
    );
  });

  const currency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const apiConnectionStatus = isLoading
    ? "Connecting..."
    : loadError
      ? "Disconnected"
      : "Live mode";
  const apiConnectionClass = isLoading
    ? "connecting"
    : loadError
      ? "disconnected"
      : "connected";

  function retryLoadingData() {
    setIsLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
  }

  function applyReportDateRange(event) {
    event.preventDefault();
    setInventoryReportError("");

    if (
      reportDates.startDate &&
      reportDates.endDate &&
      reportDates.startDate > reportDates.endDate
    ) {
      setInventoryReportError("Start date must be on or before end date.");
      return;
    }

    setAppliedReportDates({ ...reportDates });
    setReportReloadKey((key) => key + 1);
  }

  function resetReportDateRange() {
    const emptyDates = { startDate: "", endDate: "" };
    setReportDates(emptyDates);
    setAppliedReportDates(emptyDates);
    setInventoryReportError("");
    setReportReloadKey((key) => key + 1);
  }

  function exportInventoryReportCsv() {
    if (!inventoryReport) {
      return;
    }

    const csvValue = (value) =>
      `"${String(value ?? "").replaceAll('"', '""')}"`;
    const { movementSummary } = inventoryReport;
    const rows = [
      [
        "Report Section",
        "Metric",
        "SKU",
        "Product",
        "Category",
        "Quantity",
        "Unit Price",
        "Value",
        "Movement Count",
        "Movement Quantity",
        "Start Date",
        "End Date",
      ],
      [
        "Current Valuation",
        "Total Inventory Value",
        "",
        "",
        "",
        "",
        "",
        inventoryReport.totalInventoryValue,
        "",
        "",
        "",
        "",
      ],
      [
        "Movement Summary",
        "Total Movements",
        "",
        "",
        "",
        "",
        "",
        "",
        movementSummary.totalMovements,
        "",
        appliedReportDates.startDate || "All dates",
        appliedReportDates.endDate || "All dates",
      ],
      [
        "Movement Summary",
        "Stock IN",
        "",
        "",
        "",
        "",
        "",
        "",
        movementSummary.movementCountIn,
        movementSummary.totalQuantityIn,
        appliedReportDates.startDate || "All dates",
        appliedReportDates.endDate || "All dates",
      ],
      [
        "Movement Summary",
        "Stock OUT",
        "",
        "",
        "",
        "",
        "",
        "",
        movementSummary.movementCountOut,
        movementSummary.totalQuantityOut,
        appliedReportDates.startDate || "All dates",
        appliedReportDates.endDate || "All dates",
      ],
      ...inventoryReport.products.map((product) => [
        "Current Product Valuation",
        "Inventory Value",
        product.sku,
        product.name,
        product.category,
        product.quantity,
        product.unitPrice,
        product.inventoryValue,
        "",
        "",
        "",
        "",
      ]),
    ];

    const csvContent = `\uFEFF${rows
      .map((row) => row.map(csvValue).join(","))
      .join("\r\n")}`;
    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const start = appliedReportDates.startDate || "all";
    const end = appliedReportDates.endDate || "all";

    link.href = downloadUrl;
    link.download = `stockpulse-inventory-report-${start}-to-${end}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
  }

  function openEditProduct(product) {
    setEditingProduct(product);
    setEditedProduct({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: String(product.price),
      minStock: String(product.minStock),
    });
    setEditError("");
    setProductActionError("");
    setSuccessMessage("");
  }

  async function saveProductEdit(event) {
    event.preventDefault();

    const product = {
      name: editedProduct.name.trim(),
      sku: editedProduct.sku.trim().toUpperCase(),
      category: editedProduct.category.trim(),
      price: Number(editedProduct.price),
      minStock: Number(editedProduct.minStock),
    };

    setEditError("");
    setSuccessMessage("");

    if (
      !product.name ||
      product.name.length > 100 ||
      !product.sku ||
      !product.category
    ) {
      setEditError("Enter a product name (up to 100 characters), SKU, and category.");
      return;
    }

    if (
      !Number.isFinite(product.price) ||
      product.price < 0 ||
      !Number.isSafeInteger(product.minStock) ||
      product.minStock < 0
    ) {
      setEditError("Enter a valid price and nonnegative whole-number minimum stock.");
      return;
    }

    setIsSavingEdit(true);

    try {
      await fetchApiData(`/products/${editingProduct._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(product),
      });

      setEditingProduct(null);
      setEditedProduct(emptyProductUpdate);
      setSuccessMessage(`Product "${product.name}" updated successfully.`);
      setReloadKey((key) => key + 1);
      setAlertsReloadKey((key) => key + 1);
    } catch (error) {
      setEditError(
        error.status === 409
          ? "A product with this SKU already exists."
          : error.message
      );
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function deleteProduct(product) {
    const confirmed = window.confirm(
      `Delete "${product.name}"? Its stock movement history will be retained.`
    );

    if (!confirmed) {
      return;
    }

    setDeletingProductId(product._id);
    setProductActionError("");
    setSuccessMessage("");

    try {
      await fetchApiData(`/products/${product._id}`, {
        method: "DELETE",
      });

      setSuccessMessage(`Product "${product.name}" deleted successfully.`);
      setReloadKey((key) => key + 1);
      setAlertsReloadKey((key) => key + 1);
    } catch (error) {
      setProductActionError(error.message);
    } finally {
      setDeletingProductId(null);
    }
  }

  async function addProduct(event) {
    event.preventDefault();

    const product = {
      name: newProduct.name.trim(),
      sku: newProduct.sku.trim().toUpperCase(),
      category: newProduct.category.trim(),
      price: Number(newProduct.price),
      quantity: Number(newProduct.quantity),
      minStock: Number(newProduct.minStock),
    };

    setSubmitError("");
    setSuccessMessage("");

    if (
      !product.name ||
      product.name.length > 100 ||
      !product.sku ||
      !product.category
    ) {
      setSubmitError(
        "Enter a product name (up to 100 characters), SKU, and category."
      );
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
      setSubmitError("Enter a valid price and nonnegative whole-number quantities.");
      return;
    }

    setIsSubmitting(true);

    try {
      await fetchApiData("/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(product),
      });

      setNewProduct(emptyProduct);
      setShowModal(false);
      setSuccessMessage("Product created successfully.");
      setReloadKey((key) => key + 1);
    } catch (error) {
      if (error.status === 409) {
        setSubmitError("A product with this SKU already exists.");
      } else {
        setSubmitError(error.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function openStockMovement(product, type) {
    setStockProduct(product);
    setStockMovement({ ...emptyStockMovement, type });
    setStockError("");
    setSuccessMessage("");
  }

  async function submitStockMovement(event) {
    event.preventDefault();

    const quantity = Number(stockMovement.quantity);
    const note = stockMovement.note.trim();

    setStockError("");

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      setStockError("Enter a positive whole-number quantity.");
      return;
    }

    if (note.length > 200) {
      setStockError("The note must be 200 characters or fewer.");
      return;
    }

    setIsUpdatingStock(true);

    try {
      await fetchApiData(`/products/${stockProduct._id}/stock`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: stockMovement.type,
          quantity,
          note,
        }),
      });

      setSuccessMessage(
        `Stock ${stockMovement.type === "IN" ? "IN" : "OUT"} recorded for ${stockProduct.name}.`
      );
      setStockProduct(null);
      setStockMovement(emptyStockMovement);
      setReloadKey((key) => key + 1);
      setHistoryReloadKey((key) => key + 1);
      setAlertsReloadKey((key) => key + 1);
    } catch (error) {
      setStockError(error.message);
    } finally {
      setIsUpdatingStock(false);
    }
  }

  function openSupplierForm(supplier = null) {
    setEditingSupplier(supplier);
    setNewSupplier(
      supplier
        ? {
            name: supplier.name,
            contactPerson: supplier.contactPerson || "",
            email: supplier.email,
            phone: supplier.phone || "",
            address: supplier.address || "",
          }
        : emptySupplier
    );
    setSupplierFormError("");
    setSupplierActionError("");
    setSuccessMessage("");
    setShowSupplierForm(true);
  }

  async function saveSupplier(event) {
    event.preventDefault();

    const supplier = {
      name: newSupplier.name.trim(),
      contactPerson: newSupplier.contactPerson.trim(),
      email: newSupplier.email.trim().toLowerCase(),
      phone: newSupplier.phone.trim(),
      address: newSupplier.address.trim(),
    };

    setSupplierFormError("");

    if (!supplier.name || !supplier.email) {
      setSupplierFormError("Supplier name and email are required.");
      return;
    }

    if (
      supplier.name.length > 100 ||
      supplier.contactPerson.length > 100 ||
      supplier.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supplier.email) ||
      supplier.phone.length > 30 ||
      supplier.address.length > 500
    ) {
      setSupplierFormError("Check the supplier details and email address.");
      return;
    }

    setIsSubmittingSupplier(true);

    try {
      await fetchApiData(
        editingSupplier
          ? `/suppliers/${editingSupplier._id}`
          : "/suppliers",
        {
          method: editingSupplier ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(supplier),
        }
      );

      setNewSupplier(emptySupplier);
      setShowSupplierForm(false);
      setEditingSupplier(null);
      setSuccessMessage(
        editingSupplier
          ? "Supplier updated successfully."
          : "Supplier created successfully."
      );
      setSuppliersReloadKey((key) => key + 1);
    } catch (error) {
      setSupplierFormError(
        error.status === 409
          ? "A supplier with this email already exists."
          : error.message
      );
    } finally {
      setIsSubmittingSupplier(false);
    }
  }

  async function deleteSupplier(supplier) {
    const confirmed = window.confirm(
      `Delete supplier "${supplier.name}"? This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    setDeletingSupplierId(supplier._id);
    setSupplierActionError("");
    setSuccessMessage("");

    try {
      await fetchApiData(`/suppliers/${supplier._id}`, {
        method: "DELETE",
      });

      setSuccessMessage(`Supplier "${supplier.name}" deleted successfully.`);
      setSuppliersReloadKey((key) => key + 1);
    } catch (error) {
      setSupplierActionError(error.message);
    } finally {
      setDeletingSupplierId(null);
    }
  }

  function openPurchaseOrderForm() {
    setNewPurchaseOrder(emptyPurchaseOrder);
    setPurchaseOrderFormError("");
    setPurchaseOrderActionError("");
    setSuccessMessage("");
    setShowPurchaseOrderForm(true);
  }

  async function createPurchaseOrder(event) {
    event.preventDefault();
    setPurchaseOrderFormError("");

    const items = newPurchaseOrder.items.map((item) => ({
      product: item.product,
      quantity: Number(item.quantity),
    }));

    if (!newPurchaseOrder.supplier || items.length === 0) {
      setPurchaseOrderFormError("Select a supplier and add at least one product.");
      return;
    }

    if (
      items.some(
        (item) =>
          !item.product ||
          !Number.isSafeInteger(item.quantity) ||
          item.quantity <= 0
      ) ||
      new Set(items.map((item) => item.product)).size !== items.length
    ) {
      setPurchaseOrderFormError(
        "Select a different product for each line and enter a positive whole-number quantity."
      );
      return;
    }

    setIsSubmittingPurchaseOrder(true);

    try {
      await fetchApiData("/purchase-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplier: newPurchaseOrder.supplier,
          items,
        }),
      });

      setShowPurchaseOrderForm(false);
      setNewPurchaseOrder(emptyPurchaseOrder);
      setSuccessMessage("Purchase order created successfully.");
      setPurchaseOrdersReloadKey((key) => key + 1);
    } catch (error) {
      setPurchaseOrderFormError(error.message);
    } finally {
      setIsSubmittingPurchaseOrder(false);
    }
  }

  async function updatePurchaseOrderStatus(order, status) {
    setUpdatingPurchaseOrderId(order._id);
    setPurchaseOrderActionError("");
    setSuccessMessage("");

    try {
      await fetchApiData(`/purchase-orders/${order._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      setSuccessMessage(`Purchase order marked ${status.toLowerCase()} successfully.`);
      setPurchaseOrdersReloadKey((key) => key + 1);
      if (status === "Received") {
        setReloadKey((key) => key + 1);
        setHistoryReloadKey((key) => key + 1);
        setAlertsReloadKey((key) => key + 1);
      }
    } catch (error) {
      setPurchaseOrderActionError(error.message);
      setPurchaseOrdersReloadKey((key) => key + 1);
    } finally {
      setUpdatingPurchaseOrderId(null);
    }
  }

  const stats = [
    {
      title: "Total Products",
      value: dashboard?.totalProducts ?? "—",
      icon: Package,
      color: "purple",
      description: "Products in your catalog",
    },
    {
      title: "Inventory Value",
      value: dashboard ? currency(dashboard.inventoryValue) : "—",
      icon: Wallet,
      color: "blue",
      description: "Based on selling prices",
    },
    {
      title: "Available Units",
      value: dashboard?.totalUnits ?? "—",
      icon: TrendingUp,
      color: "green",
      description: "Units currently in stock",
    },
    {
      title: "Low Stock Alerts",
      value: dashboard?.lowStockCount ?? "—",
      icon: AlertTriangle,
      color: "orange",
      description: "Products needing attention",
    },
  ];

  if (isCheckingSession) return <div className="auth-loading">Checking your session...</div>;
  if (!user) return <AuthScreen onAuthenticated={setUser} initialError={sessionError} />;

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
            <span
              className={`live-status ${apiConnectionClass}`}
              role="status"
              aria-live="polite"
            >
              <span className="live-dot"></span>
              {apiConnectionStatus}
            </span>

            <button className="logout-button" onClick={handleLogout}>Log out</button>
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

            {activePage === "Inventory Reports" ? (
              <button
                type="button"
                className="primary-btn"
                onClick={exportInventoryReportCsv}
                disabled={
                  !inventoryReport ||
                  isInventoryReportLoading ||
                  Boolean(inventoryReportError)
                }
              >
                <Download size={17} />
                Export CSV
              </button>
            ) : (
              <button
                className="primary-btn"
                onClick={() => {
                  setSuccessMessage("");
                  if (activePage === "Suppliers") {
                    openSupplierForm();
                  } else if (activePage === "Purchase Orders") {
                    openPurchaseOrderForm();
                  } else {
                    setSubmitError("");
                    setShowModal(true);
                  }
                }}
              >
                <Plus size={18} />
                {activePage === "Suppliers"
                  ? "Add Supplier"
                  : activePage === "Purchase Orders"
                    ? "Create Purchase Order"
                    : "Add Product"}
              </button>
            )}
          </div>

          {(isLoading || loadError) && (
            <div
              className={`data-status ${loadError ? "data-error" : ""}`}
              role={loadError ? "alert" : "status"}
            >
              <span>
                {loadError || "Loading your inventory data..."}
              </span>
              {loadError && (
                <button type="button" onClick={retryLoadingData}>
                  Retry
                </button>
              )}
            </div>
          )}

          {successMessage && (
            <div className="data-status data-success" role="status">
              {successMessage}
            </div>
          )}

          {productActionError && (
            <div className="data-status data-error" role="alert">
              {productActionError}
            </div>
          )}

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
          {(dashboard?.lowStockCount ?? 0) > 0 && (
            <div className="alert-banner">
              <AlertTriangle size={24} />

              <div>
                <strong>Inventory attention required</strong>
                <p>
                  {dashboard.lowStockCount} products have reached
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
          {activePage === "Inventory Reports" ? (
            <section className="products-card reports-card">
              <div className="section-header">
                <div>
                  <h3>Inventory Reports</h3>
                  <p>
                    Valuation is current; movement totals use the selected date range.
                  </p>
                </div>
              </div>

              <form className="report-filters" onSubmit={applyReportDateRange}>
                <label>
                  Start date
                  <input
                    type="date"
                    value={reportDates.startDate}
                    max={reportDates.endDate || undefined}
                    onChange={(event) =>
                      setReportDates({
                        ...reportDates,
                        startDate: event.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  End date
                  <input
                    type="date"
                    value={reportDates.endDate}
                    min={reportDates.startDate || undefined}
                    onChange={(event) =>
                      setReportDates({
                        ...reportDates,
                        endDate: event.target.value,
                      })
                    }
                  />
                </label>
                <div className="report-filter-actions">
                  <button type="submit" className="primary-btn">
                    Apply Dates
                  </button>
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={resetReportDateRange}
                  >
                    Reset
                  </button>
                </div>
              </form>

              {inventoryReportError && (
                <div className="data-status data-error report-status" role="alert">
                  <span>{inventoryReportError}</span>
                  <button
                    type="button"
                    onClick={() => setReportReloadKey((key) => key + 1)}
                  >
                    Retry
                  </button>
                </div>
              )}

              {isInventoryReportLoading && (
                <p className="empty-state" role="status">
                  Loading inventory report...
                </p>
              )}

              {!isInventoryReportLoading &&
                !inventoryReportError &&
                inventoryReport && (
                  <>
                    <div className="report-summary">
                      <article className="report-metric report-value">
                        <span>Current Inventory Value</span>
                        <strong>
                          {currency(inventoryReport.totalInventoryValue)}
                        </strong>
                        <small>Based on current quantity × unit price</small>
                      </article>
                      <article className="report-metric">
                        <span>Stock IN</span>
                        <strong>
                          {inventoryReport.movementSummary.totalQuantityIn} units
                        </strong>
                        <small>
                          {inventoryReport.movementSummary.movementCountIn} movements
                        </small>
                      </article>
                      <article className="report-metric">
                        <span>Stock OUT</span>
                        <strong>
                          {inventoryReport.movementSummary.totalQuantityOut} units
                        </strong>
                        <small>
                          {inventoryReport.movementSummary.movementCountOut} movements
                        </small>
                      </article>
                      <article className="report-metric">
                        <span>Total Movements</span>
                        <strong>
                          {inventoryReport.movementSummary.totalMovements}
                        </strong>
                        <small>
                          {appliedReportDates.startDate || appliedReportDates.endDate
                            ? `${appliedReportDates.startDate || "Any date"} to ${appliedReportDates.endDate || "Any date"}`
                            : "All recorded dates"}
                        </small>
                      </article>
                    </div>

                    <div className="report-table-heading">
                      <h4>Product-wise Current Valuation</h4>
                      <p>
                        {inventoryReport.products.length} products · current stock value
                      </p>
                    </div>
                    {inventoryReport.products.length === 0 ? (
                      <p className="empty-state">No products available to value.</p>
                    ) : (
                      <div className="table-container">
                        <table className="report-table">
                          <thead>
                            <tr>
                              <th>PRODUCT</th>
                              <th>SKU</th>
                              <th>CATEGORY</th>
                              <th>QUANTITY</th>
                              <th>UNIT PRICE</th>
                              <th>STOCK VALUE</th>
                            </tr>
                          </thead>
                          <tbody>
                            {inventoryReport.products.map((product) => (
                              <tr key={product._id}>
                                <td>{product.name}</td>
                                <td>{product.sku}</td>
                                <td>{product.category}</td>
                                <td>{product.quantity} units</td>
                                <td>{currency(product.unitPrice)}</td>
                                <td>{currency(product.inventoryValue)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                )}
            </section>
          ) : activePage === "Purchase Orders" ? (
            <section className="products-card">
              <div className="section-header">
                <div>
                  <h3>Purchase Orders</h3>
                  <p>Create orders with existing suppliers and track their status</p>
                </div>
              </div>

              {purchaseOrdersError && (
                <div className="data-status data-error alerts-status" role="alert">
                  <span>{purchaseOrdersError}</span>
                  <button
                    type="button"
                    onClick={() => setPurchaseOrdersReloadKey((key) => key + 1)}
                  >
                    Retry
                  </button>
                </div>
              )}
              {purchaseOrderActionError && (
                <div className="data-status data-error alerts-status" role="alert">
                  {purchaseOrderActionError}
                </div>
              )}
              {isPurchaseOrdersLoading && (
                <p className="empty-state" role="status">Loading purchase orders...</p>
              )}
              {!isPurchaseOrdersLoading &&
                !purchaseOrdersError &&
                purchaseOrders.length === 0 && (
                  <p className="empty-state">No purchase orders yet.</p>
                )}
              {!isPurchaseOrdersLoading &&
                !purchaseOrdersError &&
                purchaseOrders.length > 0 && (
                  <div className="table-container">
                    <table className="purchase-order-table">
                      <thead>
                        <tr>
                          <th>ORDER</th>
                          <th>SUPPLIER</th>
                          <th>ITEMS</th>
                          <th>TOTAL</th>
                          <th>STATUS</th>
                          <th>CREATED</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {purchaseOrders.map((order) => {
                          const isBusy = updatingPurchaseOrderId === order._id;
                          return (
                            <tr key={order._id}>
                              <td>#{order._id.slice(-6).toUpperCase()}</td>
                              <td>{order.supplierName}</td>
                              <td>{order.items.length}</td>
                              <td>{currency(order.total)}</td>
                              <td>
                                <span className={`purchase-order-status status-${order.status.toLowerCase()}`}>
                                  {order.status}
                                </span>
                              </td>
                              <td>
                                {Number.isFinite(Date.parse(order.createdAt))
                                  ? new Intl.DateTimeFormat("en-IN", {
                                      dateStyle: "medium",
                                    }).format(new Date(order.createdAt))
                                  : "—"}
                              </td>
                              <td>
                                <div className="purchase-order-actions">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedPurchaseOrderId(
                                        selectedPurchaseOrderId === order._id
                                          ? null
                                          : order._id
                                      )
                                    }
                                  >
                                    {selectedPurchaseOrderId === order._id
                                      ? "Hide"
                                      : "View"}
                                  </button>
                                  {order.status === "Pending" && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        updatePurchaseOrderStatus(order, "Ordered")
                                      }
                                    >
                                      {isBusy ? "Saving..." : "Mark Ordered"}
                                    </button>
                                  )}
                                  {["Pending", "Ordered"].includes(order.status) && (
                                    <button
                                      type="button"
                                      className="purchase-order-cancel"
                                      disabled={isBusy}
                                      onClick={() =>
                                        updatePurchaseOrderStatus(order, "Cancelled")
                                      }
                                    >
                                      Cancel
                                    </button>
                                  )}
                                  {order.status === "Ordered" && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        updatePurchaseOrderStatus(order, "Received")
                                      }
                                    >
                                      {isBusy ? "Receiving..." : "Mark Received"}
                                    </button>
                                  )}
                                </div>
                                {selectedPurchaseOrderId === order._id && (
                                  <div className="purchase-order-details">
                                    <strong>{order.supplierName}</strong>
                                    {order.items.map((item) => (
                                      <div key={item.product}>
                                        <span>{item.productName} · {item.sku}</span>
                                        <span>
                                          {item.quantity} × {currency(item.unitPrice)} = {currency(item.lineTotal)}
                                        </span>
                                      </div>
                                    ))}
                                    <strong>Order total: {currency(order.total)}</strong>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
            </section>
          ) : activePage === "Inventory History" ? (
            <section className="products-card">
              <div className="section-header">
                <div>
                  <h3>Inventory History</h3>
                  <p>Latest stock movements across your inventory</p>
                </div>
              </div>

              {historyError && (
                <div className="data-status data-error history-status" role="alert">
                  <span>{historyError}</span>
                  <button
                    type="button"
                    onClick={() => setHistoryReloadKey((key) => key + 1)}
                  >
                    Retry
                  </button>
                </div>
              )}

              {isHistoryLoading && (
                <p className="empty-state" role="status">
                  Loading inventory history...
                </p>
              )}

              {!isHistoryLoading && !historyError && history.length === 0 && (
                <p className="empty-state">No inventory movements yet.</p>
              )}

              {!isHistoryLoading && !historyError && history.length > 0 && (
                <div className="table-container">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>PRODUCT</th>
                        <th>TYPE</th>
                        <th>QUANTITY</th>
                        <th>NOTE</th>
                        <th>DATE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((movement) => (
                        <tr key={movement._id}>
                          <td>{movement.productName}</td>
                          <td>
                            <span
                              className={`movement-badge ${
                                movement.type === "IN"
                                  ? "movement-in"
                                  : "movement-out"
                              }`}
                            >
                              {movement.type}
                            </span>
                          </td>
                          <td>{movement.quantity}</td>
                          <td>{movement.note || "—"}</td>
                          <td>
                            {Number.isFinite(Date.parse(movement.createdAt))
                              ? new Intl.DateTimeFormat("en-IN", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                }).format(new Date(movement.createdAt))
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : activePage === "Suppliers" ? (
            <section className="products-card">
              <div className="section-header">
                <div>
                  <h3>Suppliers</h3>
                  <p>Manage your supplier contact information</p>
                </div>
              </div>

              {suppliersError && (
                <div className="data-status data-error alerts-status" role="alert">
                  <span>{suppliersError}</span>
                  <button
                    type="button"
                    onClick={() => setSuppliersReloadKey((key) => key + 1)}
                  >
                    Retry
                  </button>
                </div>
              )}

              {supplierActionError && (
                <div className="data-status data-error alerts-status" role="alert">
                  {supplierActionError}
                </div>
              )}

              {isSuppliersLoading && (
                <p className="empty-state" role="status">
                  Loading suppliers...
                </p>
              )}

              {!isSuppliersLoading && !suppliersError && suppliers.length === 0 && (
                <p className="empty-state">No suppliers yet.</p>
              )}

              {!isSuppliersLoading && !suppliersError && suppliers.length > 0 && (
                <div className="table-container">
                  <table className="supplier-table">
                    <thead>
                      <tr>
                        <th>NAME</th>
                        <th>CONTACT PERSON</th>
                        <th>EMAIL</th>
                        <th>PHONE</th>
                        <th>ADDRESS</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {suppliers.map((supplier) => (
                        <tr key={supplier._id}>
                          <td>{supplier.name}</td>
                          <td>{supplier.contactPerson || "—"}</td>
                          <td>{supplier.email}</td>
                          <td>{supplier.phone || "—"}</td>
                          <td>{supplier.address || "—"}</td>
                          <td>
                            <div className="supplier-actions">
                              <button
                                type="button"
                                onClick={() => openSupplierForm(supplier)}
                                disabled={Boolean(deletingSupplierId)}
                                aria-label={`Edit ${supplier.name}`}
                              >
                                <Pencil size={13} />
                                Edit
                              </button>
                              <button
                                type="button"
                                className="delete-supplier-action"
                                onClick={() => deleteSupplier(supplier)}
                                disabled={Boolean(deletingSupplierId)}
                                aria-label={`Delete ${supplier.name}`}
                              >
                                <Trash2 size={13} />
                                {deletingSupplierId === supplier._id
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : activePage === "Low Stock Alerts" ? (
            <section className="products-card">
              <div className="section-header">
                <div>
                  <h3>Products to Restock</h3>
                  <p>Products at or below their minimum stock threshold</p>
                </div>

                <div className="search-box">
                  <Search size={18} />
                  <input
                    type="text"
                    placeholder="Search product or SKU..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>
              </div>

              {alertsError && (
                <div className="data-status data-error alerts-status" role="alert">
                  <span>{alertsError}</span>
                  <button
                    type="button"
                    onClick={() => setAlertsReloadKey((key) => key + 1)}
                  >
                    Retry
                  </button>
                </div>
              )}

              {isAlertsLoading && (
                <p className="empty-state" role="status">
                  Loading low-stock alerts...
                </p>
              )}

              {!isAlertsLoading && !alertsError && filteredAlerts.length === 0 && (
                <p className="empty-state">
                  {alerts.length === 0
                    ? "No low-stock products."
                    : "No matching products found."}
                </p>
              )}

              {!isAlertsLoading && !alertsError && filteredAlerts.length > 0 && (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>PRODUCT</th>
                        <th>SKU</th>
                        <th>CATEGORY</th>
                        <th>AVAILABLE QUANTITY</th>
                        <th>MINIMUM STOCK</th>
                        <th>SUGGESTED RESTOCK</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAlerts.map((product) => (
                        <tr key={product._id}>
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
                          <td>{product.minStock} units</td>
                          <td>
                            <span className="restock-suggestion">
                              {product.minStock - product.quantity + 1} units
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : (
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
                    <th>MIN STOCK</th>
                    <th>PRICE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => {
                    const isLow =
                      product.quantity <= product.minStock;

                    return (
                      <tr
                        key={product._id || product.id}
                        className={isLow ? "low-stock-row" : ""}
                      >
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
                        <td>{product.minStock} units</td>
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
                        <td>
                          <div className="stock-actions">
                            <button
                              type="button"
                              className="edit-product-action"
                              onClick={() => openEditProduct(product)}
                              disabled={Boolean(deletingProductId)}
                              aria-label={`Edit ${product.name}`}
                            >
                              <Pencil size={13} />
                              Edit
                            </button>
                            <button
                              type="button"
                              className="delete-product-action"
                              onClick={() => deleteProduct(product)}
                              disabled={Boolean(deletingProductId)}
                              aria-label={`Delete ${product.name}`}
                            >
                              <Trash2 size={13} />
                              {deletingProductId === product._id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                            <button
                              type="button"
                              onClick={() => openStockMovement(product, "IN")}
                              disabled={Boolean(deletingProductId)}
                            >
                              Stock IN
                            </button>
                            <button
                              type="button"
                              onClick={() => openStockMovement(product, "OUT")}
                              disabled={Boolean(deletingProductId)}
                            >
                              Stock OUT
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {isLoading && products.length === 0 && !loadError && (
                <p className="empty-state">Loading products...</p>
              )}
              {!isLoading && !loadError && filteredProducts.length === 0 && (
                <p className="empty-state">
                  No matching products found.
                </p>
              )}
            </div>
            </section>
            )}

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
            if (!isSubmitting && e.target === e.currentTarget) {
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
                disabled={isSubmitting}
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
                      disabled={isSubmitting}
                      onChange={(e) => {
                        setSubmitError("");
                        setNewProduct({
                          ...newProduct,
                          [field]: e.target.value,
                        });
                      }}
                    />
                  </label>
                  ))}
              </div>

              {submitError && (
                <p className="form-error" role="alert">
                  {submitError}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowModal(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={isSubmitting}
                >
                  {!isSubmitting && <Plus size={17} />}
                  {isSubmitting ? "Saving Product..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingProduct && (
        <div
          className="modal-overlay"
          onClick={(event) => {
            if (!isSavingEdit && event.target === event.currentTarget) {
              setEditingProduct(null);
            }
          }}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Edit ${editingProduct.name}`}
          >
            <div className="modal-header">
              <div>
                <h2>Edit Product</h2>
                <p>Update product details. Manage quantity with Stock IN/OUT.</p>
              </div>
              <button
                className="close-btn"
                onClick={() => setEditingProduct(null)}
                aria-label="Close"
                disabled={isSavingEdit}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={saveProductEdit}>
              <div className="form-grid">
                {[
                  ["name", "Product Name", "text"],
                  ["sku", "SKU", "text"],
                  ["category", "Category", "text"],
                  ["price", "Selling Price (₹)", "number"],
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
                      maxLength={field === "name" ? 100 : undefined}
                      value={editedProduct[field]}
                      disabled={isSavingEdit}
                      onChange={(event) => {
                        setEditError("");
                        setEditedProduct({
                          ...editedProduct,
                          [field]: event.target.value,
                        });
                      }}
                    />
                  </label>
                ))}
              </div>

              {editError && (
                <p className="form-error" role="alert">
                  {editError}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setEditingProduct(null)}
                  disabled={isSavingEdit}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={isSavingEdit}
                >
                  {isSavingEdit ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showSupplierForm && (
        <div
          className="modal-overlay"
          onClick={(event) => {
            if (
              !isSubmittingSupplier &&
              event.target === event.currentTarget
            ) {
              setShowSupplierForm(false);
              setEditingSupplier(null);
            }
          }}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={editingSupplier ? "Edit supplier" : "Add supplier"}
          >
            <div className="modal-header">
              <div>
                <h2>{editingSupplier ? "Edit Supplier" : "Add Supplier"}</h2>
                <p>
                  {editingSupplier
                    ? "Update supplier details below."
                    : "Enter supplier details below."}
                </p>
              </div>
              <button
                className="close-btn"
                onClick={() => {
                  setShowSupplierForm(false);
                  setEditingSupplier(null);
                }}
                aria-label="Close"
                disabled={isSubmittingSupplier}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={saveSupplier}>
              <div className="form-grid">
                {[
                  ["name", "Supplier Name", "text", true],
                  ["contactPerson", "Contact Person", "text", false],
                  ["email", "Email", "email", true],
                  ["phone", "Phone", "tel", false],
                  ["address", "Address", "text", false],
                ].map(([field, label, type, required]) => (
                  <label
                    key={field}
                    className={field === "address" ? "supplier-address" : ""}
                  >
                    {label}
                    <input
                      required={required}
                      type={type}
                      maxLength={
                        field === "name" || field === "contactPerson"
                          ? 100
                          : field === "email"
                            ? 254
                            : field === "phone"
                              ? 30
                              : 500
                      }
                      value={newSupplier[field]}
                      disabled={isSubmittingSupplier}
                      onChange={(event) => {
                        setSupplierFormError("");
                        setNewSupplier({
                          ...newSupplier,
                          [field]: event.target.value,
                        });
                      }}
                    />
                  </label>
                ))}
              </div>

              {supplierFormError && (
                <p className="form-error" role="alert">
                  {supplierFormError}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setShowSupplierForm(false);
                    setEditingSupplier(null);
                  }}
                  disabled={isSubmittingSupplier}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={isSubmittingSupplier}
                >
                  {isSubmittingSupplier
                    ? editingSupplier
                      ? "Saving Changes..."
                      : "Saving Supplier..."
                    : editingSupplier
                      ? "Save Changes"
                      : "Save Supplier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPurchaseOrderForm && (
        <div
          className="modal-overlay"
          onClick={(event) => {
            if (
              !isSubmittingPurchaseOrder &&
              event.target === event.currentTarget
            ) {
              setShowPurchaseOrderForm(false);
            }
          }}
        >
          <div
            className="modal purchase-order-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Create purchase order"
          >
            <div className="modal-header">
              <div>
                <h2>Create Purchase Order</h2>
                <p>Choose an existing supplier and products.</p>
              </div>
              <button
                className="close-btn"
                onClick={() => setShowPurchaseOrderForm(false)}
                aria-label="Close"
                disabled={isSubmittingPurchaseOrder}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={createPurchaseOrder}>
              <div className="purchase-order-form">
                <label>
                  Supplier
                  <select
                    required
                    value={newPurchaseOrder.supplier}
                    disabled={isSubmittingPurchaseOrder || isSuppliersLoading}
                    onChange={(event) =>
                      setNewPurchaseOrder({
                        ...newPurchaseOrder,
                        supplier: event.target.value,
                      })
                    }
                  >
                    <option value="">Select a supplier</option>
                    {suppliers.map((supplier) => (
                      <option key={supplier._id} value={supplier._id}>
                        {supplier.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="purchase-order-lines-heading">
                  <strong>Products</strong>
                  <button
                    type="button"
                    className="purchase-order-add-line"
                    disabled={isSubmittingPurchaseOrder}
                    onClick={() =>
                      setNewPurchaseOrder({
                        ...newPurchaseOrder,
                        items: [...newPurchaseOrder.items, { product: "", quantity: "" }],
                      })
                    }
                  >
                    <Plus size={15} /> Add product
                  </button>
                </div>
                {newPurchaseOrder.items.map((item, index) => (
                  <div className="purchase-order-line" key={`purchase-line-${index}`}>
                    <label>
                      Product
                      <select
                        required
                        value={item.product}
                        disabled={isSubmittingPurchaseOrder || isLoading}
                        onChange={(event) => {
                          const items = [...newPurchaseOrder.items];
                          items[index] = { ...items[index], product: event.target.value };
                          setNewPurchaseOrder({ ...newPurchaseOrder, items });
                          setPurchaseOrderFormError("");
                        }}
                      >
                        <option value="">Select a product</option>
                        {products.map((product) => (
                          <option
                            key={product._id}
                            value={product._id}
                            disabled={newPurchaseOrder.items.some(
                              (other, otherIndex) =>
                                otherIndex !== index && other.product === product._id
                            )}
                          >
                            {product.name} · {product.sku} ({currency(product.price)})
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Quantity
                      <input
                        required
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        disabled={isSubmittingPurchaseOrder}
                        onChange={(event) => {
                          const items = [...newPurchaseOrder.items];
                          items[index] = { ...items[index], quantity: event.target.value };
                          setNewPurchaseOrder({ ...newPurchaseOrder, items });
                          setPurchaseOrderFormError("");
                        }}
                      />
                    </label>
                    {newPurchaseOrder.items.length > 1 && (
                      <button
                        type="button"
                        className="purchase-order-remove-line"
                        aria-label={`Remove product line ${index + 1}`}
                        disabled={isSubmittingPurchaseOrder}
                        onClick={() =>
                          setNewPurchaseOrder({
                            ...newPurchaseOrder,
                            items: newPurchaseOrder.items.filter(
                              (_, itemIndex) => itemIndex !== index
                            ),
                          })
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
                <div className="purchase-order-total">
                  Estimated total <strong>{currency(purchaseOrderTotal)}</strong>
                  <small>Final total is calculated from current product prices by the server.</small>
                </div>
              </div>

              {purchaseOrderFormError && (
                <p className="form-error" role="alert">{purchaseOrderFormError}</p>
              )}
              {suppliersError && (
                <p className="form-error" role="alert">
                  <span>Suppliers could not be loaded: {suppliersError}</span>{" "}
                  <button
                    type="button"
                    className="purchase-order-retry"
                    onClick={() => setSuppliersReloadKey((key) => key + 1)}
                  >
                    Retry
                  </button>
                </p>
              )}
              {loadError && (
                <p className="form-error" role="alert">
                  Products could not be loaded: {loadError}
                </p>
              )}
              {suppliers.length === 0 && !isSuppliersLoading && !suppliersError && (
                <p className="form-error" role="alert">Add a supplier before creating an order.</p>
              )}
              {products.length === 0 && !isLoading && !loadError && (
                <p className="form-error" role="alert">Add a product before creating an order.</p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowPurchaseOrderForm(false)}
                  disabled={isSubmittingPurchaseOrder}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={
                    isSubmittingPurchaseOrder ||
                    isSuppliersLoading ||
                    Boolean(suppliersError || loadError) ||
                    suppliers.length === 0 ||
                    products.length === 0
                  }
                >
                  {isSubmittingPurchaseOrder ? "Creating Order..." : "Create Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {stockProduct && (
        <div
          className="modal-overlay"
          onClick={(event) => {
            if (!isUpdatingStock && event.target === event.currentTarget) {
              setStockProduct(null);
            }
          }}
        >
          <div
            className="modal stock-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Record stock for ${stockProduct.name}`}
          >
            <div className="modal-header">
              <div>
                <h2>Record Stock {stockMovement.type}</h2>
                <p>{stockProduct.name} · {stockProduct.sku}</p>
              </div>
              <button
                className="close-btn"
                onClick={() => setStockProduct(null)}
                aria-label="Close"
                disabled={isUpdatingStock}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={submitStockMovement}>
              <div className="form-grid stock-form">
                <label>
                  Movement
                  <select
                    value={stockMovement.type}
                    disabled={isUpdatingStock}
                    onChange={(event) => {
                      setStockError("");
                      setStockMovement({
                        ...stockMovement,
                        type: event.target.value,
                      });
                    }}
                  >
                    <option value="IN">Stock IN</option>
                    <option value="OUT">Stock OUT</option>
                  </select>
                </label>

                <label>
                  Quantity
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={stockMovement.quantity}
                    disabled={isUpdatingStock}
                    onChange={(event) => {
                      setStockError("");
                      setStockMovement({
                        ...stockMovement,
                        quantity: event.target.value,
                      });
                    }}
                  />
                </label>

                <label className="stock-note">
                  Note (optional)
                  <input
                    type="text"
                    maxLength="200"
                    value={stockMovement.note}
                    disabled={isUpdatingStock}
                    onChange={(event) => {
                      setStockError("");
                      setStockMovement({
                        ...stockMovement,
                        note: event.target.value,
                      });
                    }}
                  />
                </label>
              </div>

              {stockError && (
                <p className="form-error" role="alert">
                  {stockError}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setStockProduct(null)}
                  disabled={isUpdatingStock}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={isUpdatingStock}
                >
                  {isUpdatingStock
                    ? "Saving..."
                    : `Save Stock ${stockMovement.type}`}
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

