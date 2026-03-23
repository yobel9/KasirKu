import { useState, useEffect, useRef } from 'react'
import './index.css'

interface Product {
  id: number
  name: string
  price: number
  category: string
  stock: number
  sku: string
}

interface StoreSettings {
  name: string
  address: string
  phone: string
  tagline: string
  logo: string
}

interface Discount {
  id: number
  name: string
  type: 'percentage' | 'fixed' | 'bogo'
  value: number
  minPurchase?: number
  productId?: number
  active: boolean
  startDate?: string
  endDate?: string
}

interface User {
  id: number
  username: string
  name: string
  role: 'admin' | 'kasir'
  password: string
}

interface CartItem extends Product {
  quantity: number
  discount?: number
}

interface Transaction {
  id: number
  date: string
  items: CartItem[]
  subtotal: number
  discount: number
  total: number
  payment: number
  change: number
  cashier: string
}

interface DailySummary {
  date: string
  totalSales: number
  transactionCount: number
}

function App() {
  const [activeTab, setActiveTab] = useState<'pos' | 'products' | 'transactions' | 'dashboard' | 'settings' | 'discounts' | 'users'>('pos')
  const [cart, setCart] = useState<CartItem[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<string[]>(['Minuman', 'Makanan', 'Snack', 'Lainnya'])
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState({ name: '', price: 0, category: '', stock: 0, sku: '' })
  const [showReceipt, setShowReceipt] = useState(false)
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [paymentAmount, setPaymentAmount] = useState('')
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [showLogin, setShowLogin] = useState(true)
  const [loginData, setLoginData] = useState({ username: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const receiptRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Store Settings
  const [storeSettings, setStoreSettings] = useState<StoreSettings>({
    name: 'Toko Saya',
    address: 'Jl. Contoh No. 123',
    phone: '0123456789',
    tagline: 'Melayani Dengan Hati',
    logo: ''
  })

  // Discounts
  const [discounts, setDiscounts] = useState<Discount[]>([])

  // Users
  const [users, setUsers] = useState<User[]>([
    { id: 1, username: 'admin', name: 'Administrator', role: 'admin', password: 'admin123' },
    { id: 2, username: 'kasir', name: 'Kasir', role: 'kasir', password: 'kasir123' }
  ])

  // Load data from localStorage on mount
  useEffect(() => {
    const savedProducts = localStorage.getItem('pos-products')
    const savedTransactions = localStorage.getItem('pos-transactions')
    const savedCategories = localStorage.getItem('pos-categories')
    const savedSettings = localStorage.getItem('pos-settings')
    const savedDiscounts = localStorage.getItem('pos-discounts')
    const savedUsers = localStorage.getItem('pos-users')
    
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts))
    } else {
      const defaultProducts: Product[] = [
        { id: 1, name: 'Kopi Latte', price: 25000, category: 'Minuman', stock: 50, sku: 'KL001' },
        { id: 2, name: 'Kopi Espresso', price: 20000, category: 'Minuman', stock: 50, sku: 'KE001' },
        { id: 3, name: 'Teh Manis', price: 15000, category: 'Minuman', stock: 50, sku: 'TM001' },
        { id: 4, name: 'Roti Bakar', price: 18000, category: 'Makanan', stock: 30, sku: 'RB001' },
        { id: 5, name: 'Croissant', price: 22000, category: 'Makanan', stock: 20, sku: 'CR001' },
      ]
      setProducts(defaultProducts)
      localStorage.setItem('pos-products', JSON.stringify(defaultProducts))
    }
    
    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions))
    }
    
    if (savedCategories) {
      setCategories(JSON.parse(savedCategories))
    }

    if (savedSettings) {
      setStoreSettings(JSON.parse(savedSettings))
    }

    if (savedDiscounts) {
      setDiscounts(JSON.parse(savedDiscounts))
    } else {
      // Default discounts - automatically ACTIVE
      const defaultDiscounts: Discount[] = [
        { id: 1, name: 'Diskon 10%', type: 'percentage', value: 10, active: true },
        { id: 2, name: 'Diskon Rp 5.000', type: 'fixed', value: 5000, active: true },
      ]
      setDiscounts(defaultDiscounts)
    }

    if (savedUsers) {
      setUsers(JSON.parse(savedUsers))
    }
  }, [])

  // Save to localStorage when data changes
  useEffect(() => {
    if (products.length > 0) {
      localStorage.setItem('pos-products', JSON.stringify(products))
    }
  }, [products])

  useEffect(() => {
    localStorage.setItem('pos-transactions', JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem('pos-categories', JSON.stringify(categories))
  }, [categories])

  useEffect(() => {
    localStorage.setItem('pos-settings', JSON.stringify(storeSettings))
  }, [storeSettings])

  useEffect(() => {
    localStorage.setItem('pos-discounts', JSON.stringify(discounts))
  }, [discounts])

  useEffect(() => {
    localStorage.setItem('pos-users', JSON.stringify(users))
  }, [users])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault()
        setActiveTab('pos')
      } else if (e.key === 'F2') {
        e.preventDefault()
        setActiveTab('products')
      } else if (e.key === 'F3') {
        e.preventDefault()
        setActiveTab('transactions')
      } else if (e.key === 'F4') {
        e.preventDefault()
        setActiveTab('dashboard')
      } else if (e.key === 'Escape') {
        setShowModal(false)
        setShowReceipt(false)
      } else if (e.ctrlKey && e.key === 'f') {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.sku.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert('Stok produk habis!')
      return
    }
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id)
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prev, { ...product, quantity: 1 }]
    })
    setProducts(prev => prev.map(p => 
      p.id === product.id ? { ...p, stock: p.stock - 1 } : p
    ))
  }

  const removeFromCart = (productId: number) => {
    const item = cart.find(i => i.id === productId)
    if (item) {
      setProducts(prev => prev.map(p => 
        p.id === productId ? { ...p, stock: p.stock + item.quantity } : p
      ))
    }
    setCart(prev => prev.filter(item => item.id !== productId))
  }

  const updateQuantity = (productId: number, quantity: number) => {
    const item = cart.find(i => i.id === productId)
    if (!item) return
    
    const diff = quantity - item.quantity
    
    if (diff < 0) {
      setProducts(prev => prev.map(p => 
        p.id === productId ? { ...p, stock: p.stock - diff } : p
      ))
    } else {
      setProducts(prev => prev.map(p => 
        p.id === productId ? { ...p, stock: p.stock - diff } : p
      ))
    }
    
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }
    setCart(prev => prev.map(item => 
      item.id === productId ? { ...item, quantity } : item
    ))
  }

  const [selectedDiscountId, setSelectedDiscountId] = useState<number | ''>('')

  // Get selected discount object from id
  const selectedDiscount = discounts.find(d => d.id === selectedDiscountId) || null

  const calculateDiscount = () => {
    if (!selectedDiscount || !selectedDiscount.active) return 0
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    
    // Check minimum purchase
    if (selectedDiscount.minPurchase && subtotal < selectedDiscount.minPurchase) return 0
    
    if (selectedDiscount.type === 'percentage') {
      return Math.round(subtotal * selectedDiscount.value / 100)
    } else if (selectedDiscount.type === 'fixed') {
      return selectedDiscount.value
    }
    return 0
  }

  const discountAmount = calculateDiscount()
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const cartTotal = subtotal - discountAmount

  const handlePayment = () => {
    const payment = parseInt(paymentAmount) || 0
    if (payment < cartTotal) {
      alert('Pembayaran kurang!')
      return
    }
    
    const change = payment - cartTotal
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    
    const newTransaction: Transaction = {
      id: Date.now(),
      date: new Date().toISOString(),
      items: cart.map(item => ({ ...item, discount: (item.price * item.quantity) / cart.reduce((s, i) => s + (i.price * i.quantity), 0) * discountAmount })),
      subtotal: subtotal,
      discount: discountAmount,
      total: cartTotal,
      payment: payment,
      change: change,
      cashier: currentUser?.name || 'Kasir'
    }
    setTransactions(prev => [newTransaction, ...prev])
    setLastTransaction(newTransaction)
    setShowReceipt(true)
    setCart([])
    setPaymentAmount('')
    setSelectedDiscountId('')
  }

  const quickPayment = (amount: number) => {
    setPaymentAmount(amount.toString())
  }

  const printReceipt = () => {
    window.print()
  }

  const closeReceipt = () => {
    setShowReceipt(false)
    setLastTransaction(null)
  }

  const handleLogin = () => {
    const user = users.find(u => u.username === loginData.username && u.password === loginData.password)
    if (user) {
      setCurrentUser(user)
      setShowLogin(false)
      setLoginError('')
    } else {
      setLoginError('Username atau password salah!')
    }
  }

  const handleLogout = () => {
    setCurrentUser(null)
    setShowLogin(true)
    setLoginData({ username: '', password: '' })
    setActiveTab('pos')
  }

  const openAddModal = () => {
    setEditingProduct(null)
    setFormData({ name: '', price: 0, category: categories[0] || '', stock: 0, sku: '' })
    setShowModal(true)
  }

  const openEditModal = (product: Product) => {
    setEditingProduct(product)
    setFormData({ name: product.name, price: product.price, category: product.category, stock: product.stock, sku: product.sku })
    setShowModal(true)
  }

  const saveProduct = () => {
    if (!formData.name || !formData.category || formData.price <= 0) {
      alert('Mohon isi semua data dengan benar!')
      return
    }
    
    if (editingProduct) {
      setProducts(prev => prev.map(p => 
        p.id === editingProduct.id 
          ? { ...p, ...formData } 
          : p
      ))
    } else {
      const newProduct: Product = {
        id: Date.now(),
        ...formData
      }
      setProducts(prev => [...prev, newProduct])
    }
    setShowModal(false)
  }

  const deleteProduct = (id: number) => {
    if (confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
      setProducts(prev => prev.filter(p => p.id !== id))
    }
  }

  const addCategory = () => {
    const newCat = prompt('Masukkan nama kategori baru:')
    if (newCat && !categories.includes(newCat)) {
      setCategories(prev => [...prev, newCat])
    }
  }

  // Dashboard calculations
  const today = new Date().toDateString()
  const todayTransactions = transactions.filter(t => new Date(t.date).toDateString() === today)
  const todayRevenue = todayTransactions.reduce((sum, t) => sum + t.total, 0)
  const totalProducts = products.length
  const lowStockProducts = products.filter(p => p.stock <= 5).length

  const getDailySummary = (): DailySummary[] => {
    const summary: { [key: string]: { total: number; count: number } } = {}
    
    transactions.forEach(t => {
      const date = new Date(t.date).toDateString()
      if (!summary[date]) {
        summary[date] = { total: 0, count: 0 }
      }
      summary[date].total += t.total
      summary[date].count += 1
    })
    
    return Object.entries(summary)
      .map(([date, data]) => ({ date, totalSales: data.total, transactionCount: data.count }))
      .slice(0, 7)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Login Screen */}
      {showLogin && (
        <div className="fixed inset-0 bg-blue-600 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-blue-600">POS App</h1>
              <p className="text-gray-500 mt-2">Professional Edition</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input
                  type="text"
                  value={loginData.username}
                  onChange={e => setLoginData({ ...loginData, username: e.target.value })}
                  placeholder="Masukkan username"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  value={loginData.password}
                  onChange={e => setLoginData({ ...loginData, password: e.target.value })}
                  placeholder="Masukkan password"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              {loginError && (
                <div className="text-red-600 text-sm text-center">{loginError}</div>
              )}
              <button
                onClick={handleLogin}
                className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors"
              >
                Login
              </button>
            </div>
            <div className="mt-6 text-center text-sm text-gray-500">
              <p>Default: admin / admin123</p>
            </div>
          </div>
        </div>
      )}

      {/* Main App - Only show if logged in */}
      {!showLogin && currentUser && (
        <>
          {/* Sidebar */}
          <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
            <div className="p-6 border-b border-gray-200">
              <h1 className="text-xl font-bold text-blue-600 flex items-center gap-2">
                <span className="text-2xl">$</span>
                POS App
              </h1>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-gray-500">{currentUser.name}</span>
                <button
                  onClick={handleLogout}
                  className="text-xs text-red-600 hover:text-red-800"
                >
                  Logout
                </button>
              </div>
            </div>
        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveTab('pos')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'pos' 
                ? 'bg-blue-50 text-blue-600' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <span className="text-xl">K</span>
            Kasir
            <span className="ml-auto text-xs bg-gray-100 px-2 py-0.5 rounded">F1</span>
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'products' 
                ? 'bg-blue-50 text-blue-600' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <span className="text-xl">P</span>
            Produk
            <span className="ml-auto text-xs bg-gray-100 px-2 py-0.5 rounded">F2</span>
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'transactions' 
                ? 'bg-blue-50 text-blue-600' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <span className="text-xl">T</span>
            Transaksi
            <span className="ml-auto text-xs bg-gray-100 px-2 py-0.5 rounded">F3</span>
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'dashboard' 
                ? 'bg-blue-50 text-blue-600' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <span className="text-xl">D</span>
            Dashboard
            <span className="ml-auto text-xs bg-gray-100 px-2 py-0.5 rounded">F4</span>
          </button>
          {currentUser?.role === 'admin' && (
            <>
              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'settings' 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span className="text-xl">S</span>
                Pengaturan
              </button>
              <button
                onClick={() => setActiveTab('discounts')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'discounts' 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span className="text-xl">%</span>
                Diskon
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'users' 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span className="text-xl">U</span>
                Pengguna
              </button>
            </>
          )}
        </nav>
        <div className="p-4 border-t border-gray-200">
          <div className="text-xs text-gray-400 text-center">
            © 2024 POS App<br/>
            All Rights Reserved
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800">
            {activeTab === 'pos' ? 'Kasir' : 
             activeTab === 'products' ? 'Manajemen Produk' : 
             activeTab === 'transactions' ? 'Riwayat Transaksi' : 'Dashboard'}
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>
        </header>

        <div className="flex-1 p-6 overflow-auto">
          {/* POS Tab */}
          {activeTab === 'pos' && (
            <div className="grid grid-cols-3 gap-6 h-full">
              {/* Product Grid */}
              <div className="col-span-2 flex flex-col">
                {/* Search and Filter */}
                <div className="flex gap-4 mb-4">
                  <div className="flex-1 relative">
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Cari produk... (Ctrl+F)"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                  </div>
                  <select
                    value={selectedCategory}
                    onChange={e => setSelectedCategory(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">Semua Kategori</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                
                <div className="grid grid-cols-3 gap-4 content-start flex-1 overflow-auto">
                  {filteredProducts.map(product => (
                    <button
                      key={product.id}
                      onClick={() => addToCart(product)}
                      disabled={product.stock <= 0}
                      className="bg-white p-4 rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="flex justify-between items-start">
                        <div className="font-medium text-gray-800">{product.name}</div>
                        {product.stock <= 5 && (
                          <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded">Low</span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">{product.category}</div>
                      <div className="text-xs text-gray-400">SKU: {product.sku}</div>
                      <div className="text-xs text-gray-400">Stok: {product.stock}</div>
                      <div className="mt-2 text-blue-600 font-bold text-lg">
                        Rp {product.price.toLocaleString('id-ID')}
                      </div>
                    </button>
                  ))}
                  {filteredProducts.length === 0 && (
                    <div className="col-span-3 text-center text-gray-400 py-8">
                      Produk tidak ditemukan
                    </div>
                  )}
                </div>
              </div>

              {/* Cart */}
              <div className="bg-white rounded-xl border border-gray-200 flex flex-col h-full">
                <div className="p-4 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <span className="text-xl">K</span>
                    Keranjang
                    <span className="ml-auto bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-sm">
                      {cart.length}
                    </span>
                  </h3>
                </div>
                <div className="flex-1 p-4 overflow-auto">
                  {cart.length === 0 ? (
                    <div className="text-center text-gray-400 py-8">
                      Keranjang kosong<br/>
                      <span className="text-sm">Klik produk untuk menambahkan</span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {cart.map(item => (
                        <div key={item.id} className="flex items-center justify-between gap-2 bg-gray-50 p-2 rounded-lg">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-gray-800 truncate">{item.name}</div>
                            <div className="text-sm text-gray-500">
                              Rp {item.price.toLocaleString('id-ID')} x {item.quantity}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-7 h-7 rounded bg-gray-200 text-gray-600 hover:bg-gray-300 flex items-center justify-center"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-medium">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-7 h-7 rounded bg-gray-200 text-gray-600 hover:bg-gray-300 flex items-center justify-center"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="p-4 border-t border-gray-200 bg-gray-50">
                  {/* Discount Selector */}
                  {cart.length > 0 && discounts.filter(d => d.active).length > 0 && (
                    <div className="mb-4">
                      <label className="block text-sm text-gray-600 mb-1">Pilih Diskon</label>
                      <select
                        value={selectedDiscountId}
                        onChange={e => {
                          const val = e.target.value
                          setSelectedDiscountId(val === '' ? '' : parseInt(val))
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Tidak Ada Diskon</option>
                        {discounts.filter(d => d.active).map(disc => (
                          <option key={disc.id} value={disc.id}>
                            {disc.name} ({disc.type === 'percentage' ? disc.value + '%' : 'Rp ' + disc.value.toLocaleString('id-ID')})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-800">Rp {cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toLocaleString('id-ID')}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between items-center mb-2 text-red-600">
                      <span>Diskon</span>
                      <span className="font-bold">-Rp {discountAmount.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  <div className="mb-4">
                    <label className="block text-sm text-gray-600 mb-1">Pembayaran</label>
                    <input
                      type="number"
                      placeholder="Masukkan jumlah pembayaran"
                      value={paymentAmount}
                      onChange={e => setPaymentAmount(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex gap-2 mt-2">
                      {[cartTotal, cartTotal + 10000, cartTotal + 20000, cartTotal + 50000]
                        .filter((v, i, arr) => v > 0 && arr.indexOf(v) === i)
                        .slice(0, 4)
                        .map(amt => (
                          <button
                            key={amt}
                            onClick={() => quickPayment(amt)}
                            className="flex-1 text-xs bg-gray-200 hover:bg-gray-300 py-1 rounded"
                          >
                            {amt >= 1000 ? `Rp ${(amt/1000).toFixed(0)}rb` : amt}
                          </button>
                        ))
                      }
                    </div>
                  </div>
                  {paymentAmount && parseInt(paymentAmount) >= cartTotal && (
                    <div className="flex justify-between items-center mb-4 text-green-600">
                      <span>Kembalian</span>
                      <span className="font-bold">Rp {(parseInt(paymentAmount) - cartTotal).toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  <button
                    onClick={handlePayment}
                    disabled={cart.length === 0 || !paymentAmount || parseInt(paymentAmount) < cartTotal}
                    className="w-full py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    BAYAR
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <h3 className="font-semibold text-gray-800">Daftar Produk</h3>
                  <span className="text-sm text-gray-500">{products.length} produk</span>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={addCategory}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-sm"
                  >
                    + Kategori
                  </button>
                  <button 
                    onClick={openAddModal}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                  >
                    + Tambah Produk
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">SKU</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nama</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Kategori</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Harga</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Stok</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {products.map(product => (
                      <tr key={product.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-600 font-mono text-sm">{product.sku}</td>
                        <td className="px-4 py-3 font-medium text-gray-800">{product.name}</td>
                        <td className="px-4 py-3 text-gray-600">
                          <span className="bg-gray-100 px-2 py-1 rounded text-sm">{product.category}</span>
                        </td>
                        <td className="px-4 py-3 text-gray-600 font-medium">
                          Rp {product.price.toLocaleString('id-ID')}
                        </td>
                        <td className="px-4 py-3 text-gray-600">{product.stock}</td>
                        <td className="px-4 py-3">
                          {product.stock <= 0 ? (
                            <span className="text-red-600 text-sm font-medium">Habis</span>
                          ) : product.stock <= 5 ? (
                            <span className="text-orange-600 text-sm font-medium">Low Stock</span>
                          ) : (
                            <span className="text-green-600 text-sm font-medium">Tersedia</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button 
                            onClick={() => openEditModal(product)}
                            className="text-blue-600 hover:text-blue-800 text-sm mr-3"
                          >
                            Edit
                          </button>
                          <button 
                            onClick={() => deleteProduct(product.id)}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Transactions Tab */}
          {activeTab === 'transactions' && (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold text-gray-800">Riwayat Transaksi</h3>
                <p className="text-sm text-gray-500">{transactions.length} transaksi</p>
              </div>
              <div className="overflow-x-auto">
                {transactions.length === 0 ? (
                  <div className="p-8 text-center text-gray-400">
                    Belum ada riwayat transaksi
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">No. Transaksi</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Tanggal</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Items</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Total</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Pembayaran</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Kembalian</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {transactions.map(tx => (
                        <tr key={tx.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-gray-600 font-mono">#{tx.id}</td>
                          <td className="px-4 py-3 text-gray-600">
                            {new Date(tx.date).toLocaleDateString('id-ID', { 
                              day: 'numeric', 
                              month: 'short', 
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            <div className="max-w-xs truncate">
                              {tx.items.map(i => `${i.name} x${i.quantity}`).join(', ')}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-medium text-gray-800">
                            Rp {tx.total.toLocaleString('id-ID')}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            Rp {tx.payment.toLocaleString('id-ID')}
                          </td>
                          <td className="px-4 py-3 text-green-600">
                            Rp {tx.change.toLocaleString('id-ID')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-4 gap-6">
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="text-sm text-gray-500 mb-2">Penjualan Hari Ini</div>
                  <div className="text-2xl font-bold text-green-600">
                    Rp {todayRevenue.toLocaleString('id-ID')}
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    {todayTransactions.length} transaksi
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="text-sm text-gray-500 mb-2">Total Produk</div>
                  <div className="text-2xl font-bold text-blue-600">
                    {totalProducts}
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    produk tersedia
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="text-sm text-gray-500 mb-2">Stok Menipis</div>
                  <div className="text-2xl font-bold text-orange-600">
                    {lowStockProducts}
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    perlu restock
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="text-sm text-gray-500 mb-2">Total Transaksi</div>
                  <div className="text-2xl font-bold text-purple-600">
                    {transactions.length}
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    semua waktu
                  </div>
                </div>
              </div>

              {/* Daily Summary */}
              <div className="bg-white rounded-xl border border-gray-200">
                <div className="p-4 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-800">Ringkasan Harian (7 Hari Terakhir)</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Tanggal</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Jumlah Transaksi</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Total Penjualan</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Rata-rata per Transaksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {getDailySummary().map((day, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-gray-600">
                            {new Date(day.date).toLocaleDateString('id-ID', { 
                              weekday: 'long',
                              day: 'numeric', 
                              month: 'short', 
                              year: 'numeric'
                            })}
                          </td>
                          <td className="px-4 py-3 text-gray-800 font-medium">{day.transactionCount}</td>
                          <td className="px-4 py-3 text-green-600 font-medium">
                            Rp {day.totalSales.toLocaleString('id-ID')}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            Rp {day.transactionCount > 0 ? Math.round(day.totalSales / day.transactionCount).toLocaleString('id-ID') : 0}
                          </td>
                        </tr>
                      ))}
                      {getDailySummary().length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                            Belum ada data transaksi
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && currentUser?.role === 'admin' && (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold text-gray-800">Pengaturan Toko</h3>
                <p className="text-sm text-gray-500">Kelola informasi toko untuk struk</p>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Toko</label>
                  <input
                    type="text"
                    value={storeSettings.name}
                    onChange={e => setStoreSettings({ ...storeSettings, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
                  <textarea
                    value={storeSettings.address}
                    onChange={e => setStoreSettings({ ...storeSettings, address: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Telepon</label>
                  <input
                    type="text"
                    value={storeSettings.phone}
                    onChange={e => setStoreSettings({ ...storeSettings, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tagline</label>
                  <input
                    type="text"
                    value={storeSettings.tagline}
                    onChange={e => setStoreSettings({ ...storeSettings, tagline: e.target.value })}
                    placeholder="Contoh: Melayani Dengan Hati"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">URL Logo</label>
                  <input
                    type="text"
                    value={storeSettings.logo}
                    onChange={e => setStoreSettings({ ...storeSettings, logo: e.target.value })}
                    placeholder="https://contoh.com/logo.png"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  {storeSettings.logo && (
                    <img src={storeSettings.logo} alt="Preview" className="mt-2 h-20 object-contain" />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Discounts Tab */}
          {activeTab === 'discounts' && currentUser?.role === 'admin' && (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-800">Kelola Diskon</h3>
                  <p className="text-sm text-gray-500">{discounts.length} diskon aktif</p>
                </div>
                <button 
                  onClick={() => {
                    const newDiscount: Discount = {
                      id: Date.now(),
                      name: 'Diskon Baru',
                      type: 'percentage',
                      value: 0,
                      active: true
                    }
                    setDiscounts([...discounts, newDiscount])
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                >
                  + Tambah Diskon
                </button>
              </div>
              <div className="overflow-x-auto">
                {discounts.length === 0 ? (
                  <div className="p-8 text-center text-gray-400">
                    Belum ada diskon. Klik "+ Tambah Diskon" untuk membuat.
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nama</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Tipe</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nilai</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Min. Belanja</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {discounts.map(discount => (
                        <tr key={discount.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              value={discount.name}
                              onChange={e => setDiscounts(discounts.map(d => d.id === discount.id ? { ...d, name: e.target.value } : d))}
                              className="border border-gray-300 rounded px-2 py-1 text-sm"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={discount.type}
                              onChange={e => setDiscounts(discounts.map(d => d.id === discount.id ? { ...d, type: e.target.value as any } : d))}
                              className="border border-gray-300 rounded px-2 py-1 text-sm"
                            >
                              <option value="percentage">Persen (%)</option>
                              <option value="fixed">Fixed (Rp)</option>
                              <option value="bogo">Buy 1 Get 1</option>
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              value={discount.value}
                              onChange={e => setDiscounts(discounts.map(d => d.id === discount.id ? { ...d, value: parseInt(e.target.value) } : d))}
                              className="border border-gray-300 rounded px-2 py-1 text-sm w-20"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              value={discount.minPurchase || 0}
                              onChange={e => setDiscounts(discounts.map(d => d.id === discount.id ? { ...d, minPurchase: parseInt(e.target.value) } : d))}
                              placeholder="0"
                              className="border border-gray-300 rounded px-2 py-1 text-sm w-24"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => setDiscounts(discounts.map(d => d.id === discount.id ? { ...d, active: !d.active } : d))}
                              className={`px-2 py-1 rounded text-sm ${discount.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}
                            >
                              {discount.active ? 'Aktif' : 'Nonaktif'}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => setDiscounts(discounts.filter(d => d.id !== discount.id))}
                              className="text-red-600 hover:text-red-800 text-sm"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && currentUser?.role === 'admin' && (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-800">Kelola Pengguna</h3>
                  <p className="text-sm text-gray-500">{users.length} pengguna</p>
                </div>
                <button 
                  onClick={() => {
                    const newUser: User = {
                      id: Date.now(),
                      username: 'user' + (users.length + 1),
                      name: 'Pengguna Baru',
                      role: 'kasir',
                      password: '123456'
                    }
                    setUsers([...users, newUser])
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                >
                  + Tambah Pengguna
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Username</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nama</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Role</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Password</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {users.map(user => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={user.username}
                            onChange={e => setUsers(users.map(u => u.id === user.id ? { ...u, username: e.target.value } : u))}
                            className="border border-gray-300 rounded px-2 py-1 text-sm"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={user.name}
                            onChange={e => setUsers(users.map(u => u.id === user.id ? { ...u, name: e.target.value } : u))}
                            className="border border-gray-300 rounded px-2 py-1 text-sm"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={user.role}
                            onChange={e => setUsers(users.map(u => u.id === user.id ? { ...u, role: e.target.value as any } : u))}
                            className="border border-gray-300 rounded px-2 py-1 text-sm"
                          >
                            <option value="admin">Admin</option>
                            <option value="kasir">Kasir</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={user.password}
                            onChange={e => setUsers(users.map(u => u.id === user.id ? { ...u, password: e.target.value } : u))}
                            className="border border-gray-300 rounded px-2 py-1 text-sm"
                          />
                        </td>
                        <td className="px-4 py-3">
                          {users.length > 1 && (
                            <button
                              onClick={() => setUsers(users.filter(u => u.id !== user.id))}
                              className="text-red-600 hover:text-red-800 text-sm"
                            >
                              Hapus
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              {editingProduct ? 'Edit Produk' : 'Tambah Produk'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
                <input
                  type="text"
                  value={formData.sku}
                  onChange={e => setFormData({ ...formData, sku: e.target.value })}
                  placeholder="Contoh: KL001"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Produk *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori *</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stok</label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={e => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={saveProduct}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {showReceipt && lastTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm" ref={receiptRef}>
            <div className="text-center border-b border-gray-200 pb-4 mb-4">
              {storeSettings.logo && (
                <img src={storeSettings.logo} alt="Logo" className="h-16 mx-auto mb-2" />
              )}
              <h3 className="text-lg font-bold text-gray-800">{storeSettings.name}</h3>
              <p className="text-sm text-gray-500">{storeSettings.address}</p>
              <p className="text-sm text-gray-500">Telp: {storeSettings.phone}</p>
            </div>
            
            <div className="text-sm text-gray-600 mb-4">
              <p>No: #{lastTransaction.id}</p>
              <p>Tanggal: {new Date(lastTransaction.date).toLocaleString('id-ID')}</p>
              <p>Kasir: {lastTransaction.cashier}</p>
            </div>

            <div className="border-t border-b border-gray-200 py-4 mb-4">
              {lastTransaction.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm mb-2">
                  <div>
                    <span>{item.name}</span>
                    <span className="text-gray-500"> x{item.quantity}</span>
                  </div>
                  <span>Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Subtotal</span>
              <span>Rp {lastTransaction.subtotal.toLocaleString('id-ID')}</span>
            </div>
            {lastTransaction.discount > 0 && (
              <div className="flex justify-between text-sm text-red-600 mb-2">
                <span>Diskon</span>
                <span>-Rp {lastTransaction.discount.toLocaleString('id-ID')}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg mb-2">
              <span>Total</span>
              <span>Rp {lastTransaction.total.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Pembayaran</span>
              <span>Rp {lastTransaction.payment.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between font-bold text-lg mb-6 text-green-600">
              <span>Kembalian</span>
              <span>Rp {lastTransaction.change.toLocaleString('id-ID')}</span>
            </div>

            <div className="text-center text-sm text-gray-500">
              <p>{storeSettings.tagline}</p>
              <p>Terima kasih atas kunjungan Anda!</p>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={printReceipt}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Cetak
              </button>
              <button
                onClick={closeReceipt}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  )
}

export default App
