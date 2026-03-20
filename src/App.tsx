import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  BarChart3, 
  Plus, 
  Trash2, 
  RefreshCw,
  TrendingUp,
  DollarSign,
  Package,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';

interface Order {
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  product: string;
  quantity: number;
  unitPrice: number;
  totalAmount?: number;
  status: string;
  createdBy: string;
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  orderDate?: string;
}

interface AnalyticsData {
  totalRevenue: number;
  averageOrderValue: number;
  statusCounts: {
    Pending: number;
    "In progress": number;
    Completed: number;
  };
  topProduct: string;
  chartData: { product: string; totalSales: number }[];
}

export default function App() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Order>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    product: '',
    quantity: 1,
    unitPrice: 0,
    status: 'Pending',
    createdBy: 'Admin',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States'
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const errors: Record<string, string> = {};
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'product', 'createdBy'];
    
    requiredFields.forEach(field => {
      if (!formData[field as keyof Order]) {
        errors[field] = 'Please fill the field';
      }
    });

    if (formData.email && !/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      errors.email = 'Please fill a valid email address';
    }

    if (formData.phone && !/^\d{10}$/.test(formData.phone)) {
      errors.phone = 'Phone must be exactly 10 digits';
    }

    if (formData.quantity < 1) {
      errors.quantity = 'Quantity must be at least 1';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/orders');
      if (response.data.success) {
        setOrders(response.data.data);
        calculateAnalytics(response.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch orders. Make sure MongoDB is connected.');
    } finally {
      setLoading(false);
    }
  };

  const calculateAnalytics = async (orderData: Order[]) => {
    try {
      const response = await axios.post('/api/analytics', orderData);
      if (response.data.success) {
        setAnalytics(response.data.data);
      }
    } catch (err) {
      console.error('Analytics error:', err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    console.log("Submitting formData:", formData);
    if (!validateForm()) return;
    
    try {
      const response = await axios.post('/api/orders', formData);
      console.log("API Response:", response.data);
      if (response.data.success) {
        setShowForm(false);
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          product: '',
          quantity: 1,
          unitPrice: 0,
          status: 'Pending',
          createdBy: 'Admin',
          street: '',
          city: '',
          state: '',
          postalCode: '',
          country: 'United States'
        });
        setFormErrors({});
        fetchOrders();
      }
    } catch (err: any) {
      console.error("Axios Error Details:", {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        config: err.config
      });
      const message = err.response?.data?.message || 'Error creating order';
      alert(message);
    }
  };

  const deleteOrder = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    try {
      const response = await axios.delete(`/api/orders/${id}`);
      if (response.data.success) {
        fetchOrders();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting order');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <LayoutDashboard className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Dashboard Builder</h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={fetchOrders}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button 
              onClick={() => setShowForm(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm"
            >
              <Plus className="w-4 h-4" />
              New Order
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-4 shadow-sm">
            <div className="bg-red-100 p-2 rounded-lg">
              <AlertCircle className="text-red-600 w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-red-800 font-bold text-lg mb-1">Database Connection Error</h3>
              <p className="text-red-700 text-sm mb-4">{error}</p>
              
              <div className="bg-white/50 rounded-lg p-4 border border-red-100">
                <h4 className="text-red-800 font-semibold text-sm mb-2 uppercase tracking-wider">How to Fix:</h4>
                <ol className="list-decimal list-inside text-red-700 text-sm space-y-2">
                  <li>
                    <strong>Check Connection String:</strong> Open <strong>Settings</strong> (⚙️ gear icon) → <strong>Secrets</strong>. 
                    Ensure <code>MONGODB_URI</code> starts with <code>mongodb+srv://</code> and contains your real username/password.
                  </li>
                  <li>
                    <strong>Whitelist IP:</strong> In MongoDB Atlas, go to <strong>Network Access</strong>. 
                    Click <strong>Add IP Address</strong> and select <strong>"Allow Access From Anywhere" (0.0.0.0/0)</strong>.
                  </li>
                  <li>
                    <strong>Restart App:</strong> After adding the secret, the app will rebuild. If it doesn't, try refreshing the page.
                  </li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Revenue" 
            value={`$${analytics?.totalRevenue.toLocaleString() || '0'}`} 
            icon={<DollarSign className="w-6 h-6 text-emerald-600" />}
            color="bg-emerald-50"
          />
          <StatCard 
            title="Avg Order Value" 
            value={`$${analytics?.averageOrderValue.toFixed(2) || '0.00'}`} 
            icon={<TrendingUp className="w-6 h-6 text-blue-600" />}
            color="bg-blue-50"
          />
          <StatCard 
            title="Total Orders" 
            value={orders.length.toString()} 
            icon={<ShoppingCart className="w-6 h-6 text-indigo-600" />}
            color="bg-indigo-50"
          />
          <StatCard 
            title="Top Product" 
            value={analytics?.topProduct || 'N/A'} 
            icon={<Package className="w-6 h-6 text-amber-600" />}
            color="bg-amber-50"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Orders Table */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="font-bold text-lg">Recent Orders</h2>
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Live Data</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Customer</th>
                    <th className="px-6 py-3 font-semibold">Product</th>
                    <th className="px-6 py-3 font-semibold">Amount</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                    <th className="px-6 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                        {loading ? 'Loading orders...' : 'No orders found. Create your first one!'}
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order._id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-900">{order.firstName} {order.lastName}</div>
                          <div className="text-xs text-slate-500">{order.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">{order.product}</div>
                          <div className="text-xs text-slate-500">Qty: {order.quantity}</div>
                        </td>
                        <td className="px-6 py-4 font-semibold text-sm">
                          ${order.totalAmount?.toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => order._id && deleteOrder(order._id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Analytics Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-600" />
                Status Distribution
              </h2>
              <div className="space-y-4">
                <StatusProgress 
                  label="Completed" 
                  count={analytics?.statusCounts.Completed || 0} 
                  total={orders.length} 
                  color="bg-emerald-500"
                />
                <StatusProgress 
                  label="In Progress" 
                  count={analytics?.statusCounts["In progress"] || 0} 
                  total={orders.length} 
                  color="bg-blue-500"
                />
                <StatusProgress 
                  label="Pending" 
                  count={analytics?.statusCounts.Pending || 0} 
                  total={orders.length} 
                  color="bg-amber-500"
                />
              </div>
            </div>

            <div className="bg-indigo-600 rounded-2xl shadow-lg p-6 text-white">
              <h3 className="font-bold text-lg mb-2">AI Insights</h3>
              <p className="text-indigo-100 text-sm leading-relaxed">
                {orders.length > 0 
                  ? `Your top performing product is ${analytics?.topProduct}. You've generated $${analytics?.totalRevenue.toLocaleString()} in total revenue with an average order value of $${analytics?.averageOrderValue.toFixed(2)}.`
                  : "Start adding orders to see automated business insights and revenue projections."}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 rounded-t-2xl z-10">
              <div>
                <h2 className="font-bold text-2xl tracking-tight">Create New Order</h2>
                <p className="text-slate-500 text-sm">Fill in customer and product details</p>
              </div>
              <button 
                onClick={() => {
                  setShowForm(false);
                  setFormErrors({});
                }}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <Plus className="w-6 h-6 rotate-45 text-slate-400" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
              {/* Customer Identity */}
              <section>
                <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <div className="w-1 h-4 bg-indigo-600 rounded-full"></div>
                  Customer Identity
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField 
                    label="First Name" 
                    error={formErrors.firstName}
                    value={formData.firstName}
                    onChange={v => setFormData({...formData, firstName: v})}
                  />
                  <FormField 
                    label="Last Name" 
                    error={formErrors.lastName}
                    value={formData.lastName}
                    onChange={v => setFormData({...formData, lastName: v})}
                  />
                  <FormField 
                    label="Email Address" 
                    type="email"
                    error={formErrors.email}
                    value={formData.email}
                    onChange={v => setFormData({...formData, email: v})}
                  />
                  <FormField 
                    label="Phone Number" 
                    placeholder="10 digits"
                    error={formErrors.phone}
                    value={formData.phone}
                    onChange={v => setFormData({...formData, phone: v})}
                  />
                </div>
              </section>

              {/* Shipping Logistics */}
              <section>
                <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <div className="w-1 h-4 bg-indigo-600 rounded-full"></div>
                  Shipping Logistics
                </h3>
                <div className="space-y-6">
                  <FormField 
                    label="Street Address" 
                    value={formData.street || ''}
                    onChange={v => setFormData({...formData, street: v})}
                  />
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="col-span-2">
                      <FormField 
                        label="City" 
                        value={formData.city || ''}
                        onChange={v => setFormData({...formData, city: v})}
                      />
                    </div>
                    <FormField 
                      label="State" 
                      value={formData.state || ''}
                      onChange={v => setFormData({...formData, state: v})}
                    />
                    <FormField 
                      label="Zip" 
                      value={formData.postalCode || ''}
                      onChange={v => setFormData({...formData, postalCode: v})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Country</label>
                    <select 
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none appearance-none cursor-pointer"
                      value={formData.country}
                      onChange={e => setFormData({...formData, country: e.target.value})}
                    >
                      {['United States', 'Canada', 'Australia', 'Singapore', 'Hong Kong'].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              {/* Product Selection */}
              <section>
                <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <div className="w-1 h-4 bg-indigo-600 rounded-full"></div>
                  Product Selection
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-3">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Product Name</label>
                    <select 
                      className={`w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none appearance-none cursor-pointer ${formErrors.product ? 'ring-2 ring-red-500/20 bg-red-50' : ''}`}
                      value={formData.product}
                      onChange={e => {
                        const val = e.target.value;
                        console.log("Selected product:", val);
                        setFormData({ ...formData, product: val });
                      }}
                    >
                      <option value="">Select a product</option>
                      <option value="Fiber Internet 300 Mbps">Fiber Internet 300 Mbps</option>
                      <option value="5GUnlimited Mobile Plan">5GUnlimited Mobile Plan</option>
                      <option value="Fiber Internet 1 Gbps">Fiber Internet 1 Gbps</option>
                      <option value="Business Internet 500 Mbps">Business Internet 500 Mbps</option>
                      <option value="VoIP Corporate Package">VoIP Corporate Package</option>
                    </select>
                    {formErrors.product && <p className="text-red-500 text-[10px] font-bold uppercase tracking-wider mt-2">{formErrors.product}</p>}
                  </div>
                  <FormField 
                    label="Quantity" 
                    type="number"
                    error={formErrors.quantity}
                    value={formData.quantity.toString()}
                    onChange={(v: string) => setFormData({...formData, quantity: parseInt(v) || 0})}
                  />
                  <FormField 
                    label="Unit Price ($)" 
                    type="number"
                    value={formData.unitPrice.toString()}
                    onChange={(v: string) => setFormData({...formData, unitPrice: parseFloat(v) || 0})}
                  />
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Total Amount</label>
                    <div className="w-full bg-slate-100 border-none rounded-xl px-4 py-3 text-indigo-600 font-bold">
                      ${(formData.quantity * formData.unitPrice).toLocaleString()}
                    </div>
                  </div>
                </div>
              </section>

              {/* Metadata */}
              <section className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
                  <select 
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none appearance-none cursor-pointer"
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In progress">In progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <FormField 
                  label="Created By" 
                  error={formErrors.createdBy}
                  value={formData.createdBy}
                  onChange={v => setFormData({...formData, createdBy: v})}
                />
              </section>

              <div className="pt-6 border-t border-slate-100 flex justify-end gap-4">
                <button 
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormErrors({});
                  }}
                  className="px-6 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all active:scale-95"
                >
                  Confirm Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function FormField({ label, type = "text", placeholder, value, onChange, error, readonly = false }: any) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-slate-700">{label}</label>
      <input 
        type={type}
        placeholder={placeholder}
        readOnly={readonly}
        className={`w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none ${readonly ? 'cursor-not-allowed opacity-70' : ''} ${error ? 'ring-2 ring-red-500/20 bg-red-50' : ''}`}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      {error && <p className="text-red-500 text-[10px] font-bold uppercase tracking-wider">{error}</p>}
    </div>
  );
}

function StatCard({ title, value, icon, color }: any) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex items-center gap-4">
      <div className={`${color} p-3 rounded-xl`}>
        {icon}
      </div>
      <div>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    'Pending': 'bg-amber-100 text-amber-700 border-amber-200',
    'In progress': 'bg-blue-100 text-blue-700 border-blue-200',
    'Completed': 'bg-emerald-100 text-emerald-700 border-emerald-200'
  };
  
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${colors[status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
      {status}
    </span>
  );
}

function StatusProgress({ label, count, total, color }: any) {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <span className="text-sm font-semibold text-slate-700">{label}</span>
        <span className="text-xs font-bold text-slate-500">{count} ({Math.round(percentage)}%)</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div 
          className={`h-full ${color} transition-all duration-500`} 
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
