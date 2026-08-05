import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Admin() {
  const { user, loading, isAdmin } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState('dashboard');
  const [data, setData] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [zones, setZones] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customOrders, setCustomOrders] = useState([]);
  const [settings, setSettings] = useState({ gst_rate_percent: 18 });
  const [productDraft, setProductDraft] = useState({
    name: '',
    description: '',
    price: 299,
    stock: 10,
    weight_kg: 0.2,
    type: 'scented_jar',
    category_id: '',
    is_customizable: false,
    image_paths: [],
  });
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      loadAll();
    }
  }, [loading, user, isAdmin]);

  async function loadAll() {
    try {
      const [
        dash,
        pr,
        ord,
        cp,
        bl,
        ct,
        zn,
        cu,
        co,
        st,
      ] = await Promise.all([
        api('/admin/dashboard'),
        api('/admin/products'),
        api('/admin/orders'),
        api('/admin/coupons'),
        api('/admin/blogs'),
        api('/admin/categories'),
        api('/admin/shipping-zones'),
        api('/admin/customers'),
        api('/admin/custom-orders'),
        api('/admin/settings'),
      ]);
      setData(dash);
      setProducts(pr.products || []);
      setOrders(ord.orders || []);
      setCoupons(cp.coupons || []);
      setBlogs(bl.posts || []);
      setCategories(ct.categories || []);
      setZones(zn.zones || []);
      setCustomers(cu.customers || []);
      setCustomOrders(co.orders || []);
      setSettings(st || { gst_rate_percent: 18 });
    } catch (e) {
      setData(null);
      toast(e.message, 'error');
    }
  }

  async function uploadProductImages(files) {
    const fd = new FormData();
    for (const f of files) fd.append('images', f);
    const res = await api('/admin/products/upload', { method: 'POST', body: fd });
    return res.paths || [];
  }

  async function createProduct(e) {
    e.preventDefault();
    try {
      setBusy(true);
      if (editingProduct) {
        await api(`/admin/products/${editingProduct.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            ...productDraft,
            category_id: productDraft.category_id ? Number(productDraft.category_id) : null,
          }),
        });
        toast('Product updated', 'success');
        setEditingProduct(null);
        setShowEditModal(false);
      } else {
        await api('/admin/products', {
          method: 'POST',
          body: JSON.stringify({
            ...productDraft,
            category_id: productDraft.category_id ? Number(productDraft.category_id) : null,
          }),
        });
        toast('Product created', 'success');
      }
      setProductDraft({
        name: '',
        description: '',
        price: 299,
        stock: 10,
        weight_kg: 0.2,
        type: 'scented_jar',
        category_id: '',
        is_customizable: false,
        image_paths: [],
      });
      setImageUrlInput('');
      await loadAll();
    } catch (e2) {
      toast(e2.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  function openEditProduct(product) {
    setEditingProduct(product);
    setProductDraft({
      name: product.name,
      description: product.description,
      price: Number(product.price),
      stock: product.stock,
      weight_kg: Number(product.weight_kg),
      type: product.type,
      category_id: product.category_id || '',
      is_customizable: product.is_customizable,
      image_paths: Array.isArray(product.images) ? product.images : [],
    });
    setImageUrlInput('');
    setShowEditModal(true);
  }

  function closeEditModal() {
    setEditingProduct(null);
    setShowEditModal(false);
    setProductDraft({
      name: '',
      description: '',
      price: 299,
      stock: 10,
      weight_kg: 0.2,
      type: 'scented_jar',
      category_id: '',
      is_customizable: false,
      image_paths: [],
    });
    setImageUrlInput('');
  }

  function removeImage(imagePath) {
    setProductDraft((s) => ({
      ...s,
      image_paths: s.image_paths.filter((p) => p !== imagePath),
    }));
  }

  async function deleteProduct(id) {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api(`/admin/products/${id}`, { method: 'DELETE' });
      toast('Product deleted', 'success');
      await loadAll();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function patchOrderStatus(id, status) {
    try {
      await api(`/admin/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast('Order updated', 'success');
      await loadAll();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function saveSettings() {
    try {
      await api('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({ gst_rate_percent: Number(settings.gst_rate_percent) }),
      });
      toast('Settings saved', 'success');
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function createCoupon() {
    const code = window.prompt('Coupon code (e.g. FESTIVE10)');
    if (!code) return;
    try {
      await api('/admin/coupons', {
        method: 'POST',
        body: JSON.stringify({
          code,
          discount_type: 'percent',
          discount_value: 10,
          min_order: 0,
          usage_limit: 500,
          is_active: true,
        }),
      });
      toast('Coupon created', 'success');
      await loadAll();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function toggleCoupon(c) {
    try {
      await api(`/admin/coupons/${c.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_active: !c.is_active }),
      });
      await loadAll();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function createCategory() {
    const name = window.prompt('Category name');
    if (!name) return;
    const type = window.prompt('Type: scent | occasion | size | collection', 'scent');
    if (!type) return;
    try {
      await api('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name, type }),
      });
      toast('Category created', 'success');
      await loadAll();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function createZone() {
    const zone_name = window.prompt('Zone name', 'Delhi NCR');
    if (!zone_name) return;
    try {
      await api('/admin/shipping-zones', {
        method: 'POST',
        body: JSON.stringify({
          zone_name,
          pincodes: '110001,110002',
          base_rate: 60,
          per_kg_rate: 30,
        }),
      });
      await loadAll();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function createBlog() {
    const title = window.prompt('Blog title');
    if (!title) return;
    try {
      await api('/admin/blogs', {
        method: 'POST',
        body: JSON.stringify({
          title,
          content: '<p>Write your article here.</p>',
          author: 'Aromacandle',
          is_published: false,
        }),
      });
      await loadAll();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function publishBlog(p) {
    try {
      await api(`/admin/blogs/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_published: !p.is_published }),
      });
      await loadAll();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function updateCustomOrderStatus(id, status) {
    try {
      await api(`/admin/custom-orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadAll();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  if (!user) {
    return (
      <Layout>
        <SEO title="Admin" />
        <div className="container section">
          <p>
            <Link to="/login">Sign in</Link> as admin.
          </p>
        </div>
      </Layout>
    );
  }

  if (!isAdmin) {
    return (
      <Layout>
        <SEO title="Admin" />
        <div className="container section">
          <p>You do not have admin access.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title="Admin dashboard" />
      <div className="container section">
        <h1>Admin</h1>
        <div className="admin-tabs">
          {[
            'dashboard',
            'products',
            'orders',
            'customers',
            'categories',
            'coupons',
            'blogs',
            'shipping',
            'customOrders',
            'settings',
          ].map((t) => (
            <button
              key={t}
              type="button"
              className={tab === t ? 'btn btn-primary' : 'btn btn-outline'}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'dashboard' && data && (
          <div className="admin-grid">
            <div className="card">
              <h2>Overview</h2>
              <p>Customers: {data.totalUsers}</p>
              <p>Orders: {data.totalOrders}</p>
              <p>Revenue (paid): ₹{Number(data.revenue).toLocaleString('en-IN')}</p>
            </div>
            <div className="card">
              <h2>Low stock</h2>
              {data.lowStock?.length ? (
                <ul>
                  {data.lowStock.map((p) => (
                    <li key={p.id}>
                      {p.name} — {p.stock} left
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">All good.</p>
              )}
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div className="card">
            <h2>Products</h2>
            <form onSubmit={createProduct} className="stack">
              <div className="inline-row">
                <input
                  placeholder="Name"
                  value={productDraft.name}
                  onChange={(e) => setProductDraft((s) => ({ ...s, name: e.target.value }))}
                  required
                />
                <select
                  value={productDraft.type}
                  onChange={(e) => setProductDraft((s) => ({ ...s, type: e.target.value }))}
                >
                  <option value="scented_jar">scented_jar</option>
                  <option value="pillar">pillar</option>
                  <option value="wax_melt">wax_melt</option>
                  <option value="soy">soy</option>
                  <option value="tea_light">tea_light</option>
                  <option value="wax_sachet">wax_sachet</option>
                </select>
                <select
                  value={productDraft.category_id}
                  onChange={(e) => setProductDraft((s) => ({ ...s, category_id: e.target.value }))}
                >
                  <option value="">No primary category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                placeholder="Description"
                value={productDraft.description}
                onChange={(e) => setProductDraft((s) => ({ ...s, description: e.target.value }))}
                rows={3}
              />
              <div className="inline-row">
                <input
                  type="number"
                  step="0.01"
                  value={productDraft.price}
                  onChange={(e) => setProductDraft((s) => ({ ...s, price: Number(e.target.value) }))}
                />
                <input
                  type="number"
                  value={productDraft.stock}
                  onChange={(e) => setProductDraft((s) => ({ ...s, stock: Number(e.target.value) }))}
                />
                <input
                  type="number"
                  step="0.01"
                  value={productDraft.weight_kg}
                  onChange={(e) =>
                    setProductDraft((s) => ({ ...s, weight_kg: Number(e.target.value) }))
                  }
                />
                <label>
                  <input
                    type="checkbox"
                    checked={productDraft.is_customizable}
                    onChange={(e) =>
                      setProductDraft((s) => ({ ...s, is_customizable: e.target.checked }))
                    }
                  />
                  Customizable
                </label>
              </div>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={async (e) => {
                  const files = Array.from(e.target.files || []);
                  if (!files.length) return;
                  try {
                    const paths = await uploadProductImages(files);
                    setProductDraft((s) => ({
                      ...s,
                      image_paths: [...new Set([...(s.image_paths || []), ...paths])],
                    }));
                    toast('Images uploaded', 'success');
                  } catch (er) {
                    toast(er.message, 'error');
                  }
                }}
              />
              <div className="inline-row">
                <input
                  type="url"
                  placeholder="Or paste image URL"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    const u = imageUrlInput.trim();
                    if (!u) return;
                    setProductDraft((s) => ({
                      ...s,
                      image_paths: [...new Set([...(s.image_paths || []), u])],
                    }));
                    setImageUrlInput('');
                  }}
                >
                  Add image URL
                </button>
              </div>
              {productDraft.image_paths.length > 0 && (
                <div className="admin-images-preview">
                  {productDraft.image_paths.map((p) => (
                    <div key={p} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <img src={p} alt="product" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px' }} />
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => removeImage(p)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <p className="muted small" style={{ width: '100%' }}>Selected {productDraft.image_paths.length} image(s)</p>
                </div>
              )}
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Saving...' : 'Create product'}
              </button>
            </form>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.name}</td>
                      <td>₹{Number(p.price).toLocaleString('en-IN')}</td>
                      <td>{p.stock}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => openEditProduct(p)}
                        >
                          Edit
                        </button>
                        <button type="button" className="btn btn-outline" onClick={() => deleteProduct(p.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="card admin-table-wrap">
            <h2>Orders</h2>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Update</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.user?.name || '-'}</td>
                    <td>₹{Number(o.total).toLocaleString('en-IN')}</td>
                    <td>{o.status}</td>
                    <td>{o.payment_status}</td>
                    <td>
                      <select
                        value={o.status}
                        onChange={(e) => patchOrderStatus(o.id, e.target.value)}
                      >
                        {['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'failed'].map(
                          (s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'customers' && (
          <div className="card admin-table-wrap">
            <h2>Customers</h2>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>{c.email}</td>
                    <td>{c.phone || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'categories' && (
          <div className="card admin-table-wrap">
            <h2>Categories</h2>
            <button type="button" className="btn btn-primary" onClick={createCategory}>
              Add category
            </button>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Type</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td>{c.name}</td>
                    <td>{c.type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'coupons' && (
          <div className="card admin-table-wrap">
            <h2>Coupons</h2>
            <button type="button" className="btn btn-primary" onClick={createCoupon}>
              Create coupon
            </button>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Type</th>
                  <th>Value</th>
                  <th>Active</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c.id}>
                    <td>{c.code}</td>
                    <td>{c.discount_type}</td>
                    <td>{c.discount_value}</td>
                    <td>
                      <button type="button" className="btn btn-ghost" onClick={() => toggleCoupon(c)}>
                        {c.is_active ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'blogs' && (
          <div className="card admin-table-wrap">
            <h2>Blogs</h2>
            <button type="button" className="btn btn-primary" onClick={createBlog}>
              Create post
            </button>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Published</th>
                </tr>
              </thead>
              <tbody>
                {blogs.map((b) => (
                  <tr key={b.id}>
                    <td>{b.title}</td>
                    <td>{b.author}</td>
                    <td>
                      <button type="button" className="btn btn-ghost" onClick={() => publishBlog(b)}>
                        {b.is_published ? 'Unpublish' : 'Publish'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'shipping' && (
          <div className="card admin-table-wrap">
            <h2>Shipping zones</h2>
            <button type="button" className="btn btn-primary" onClick={createZone}>
              Add zone
            </button>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Zone</th>
                  <th>Base</th>
                  <th>Per kg</th>
                </tr>
              </thead>
              <tbody>
                {zones.map((z) => (
                  <tr key={z.id}>
                    <td>{z.zone_name}</td>
                    <td>{z.base_rate}</td>
                    <td>{z.per_kg_rate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'customOrders' && (
          <div className="card admin-table-wrap">
            <h2>Custom orders</h2>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Scent</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {customOrders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.name}</td>
                    <td>{o.product_type}</td>
                    <td>{o.scent || '-'}</td>
                    <td>
                      <select
                        value={o.status}
                        onChange={(e) => updateCustomOrderStatus(o.id, e.target.value)}
                      >
                        {['new', 'quoted', 'in_progress', 'completed', 'cancelled'].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'settings' && (
          <div className="card">
            <h2>Store settings</h2>
            <label>
              GST Rate (%)
              <input
                type="number"
                value={settings.gst_rate_percent}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, gst_rate_percent: e.target.value }))
                }
              />
            </label>
            <button type="button" className="btn btn-primary" onClick={saveSettings}>
              Save settings
            </button>
          </div>
        )}
      </div>

      {showEditModal && (
        <div className="modal-overlay" onClick={closeEditModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Product</h2>
              <button type="button" className="btn-close" onClick={closeEditModal}>×</button>
            </div>
            <form onSubmit={createProduct} className="stack">
              <div className="inline-row">
                <input
                  placeholder="Name"
                  value={productDraft.name}
                  onChange={(e) => setProductDraft((s) => ({ ...s, name: e.target.value }))}
                  required
                />
                <select
                  value={productDraft.type}
                  onChange={(e) => setProductDraft((s) => ({ ...s, type: e.target.value }))}
                >
                  <option value="scented_jar">scented_jar</option>
                  <option value="pillar">pillar</option>
                  <option value="wax_melt">wax_melt</option>
                  <option value="soy">soy</option>
                  <option value="tea_light">tea_light</option>
                  <option value="wax_sachet">wax_sachet</option>
                </select>
                <select
                  value={productDraft.category_id}
                  onChange={(e) => setProductDraft((s) => ({ ...s, category_id: e.target.value }))}
                >
                  <option value="">No primary category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                placeholder="Description"
                value={productDraft.description}
                onChange={(e) => setProductDraft((s) => ({ ...s, description: e.target.value }))}
                rows={3}
              />
              <div className="inline-row">
                <input
                  type="number"
                  step="0.01"
                  value={productDraft.price}
                  onChange={(e) => setProductDraft((s) => ({ ...s, price: Number(e.target.value) }))}
                />
                <input
                  type="number"
                  value={productDraft.stock}
                  onChange={(e) => setProductDraft((s) => ({ ...s, stock: Number(e.target.value) }))}
                />
                <input
                  type="number"
                  step="0.01"
                  value={productDraft.weight_kg}
                  onChange={(e) =>
                    setProductDraft((s) => ({ ...s, weight_kg: Number(e.target.value) }))
                  }
                />
                <label>
                  <input
                    type="checkbox"
                    checked={productDraft.is_customizable}
                    onChange={(e) =>
                      setProductDraft((s) => ({ ...s, is_customizable: e.target.checked }))
                    }
                  />
                  Customizable
                </label>
              </div>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={async (e) => {
                  const files = Array.from(e.target.files || []);
                  if (!files.length) return;
                  try {
                    const paths = await uploadProductImages(files);
                    setProductDraft((s) => ({
                      ...s,
                      image_paths: [...new Set([...(s.image_paths || []), ...paths])],
                    }));
                    toast('Images uploaded', 'success');
                  } catch (er) {
                    toast(er.message, 'error');
                  }
                }}
              />
              <div className="inline-row">
                <input
                  type="url"
                  placeholder="Or paste image URL"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    const u = imageUrlInput.trim();
                    if (!u) return;
                    setProductDraft((s) => ({
                      ...s,
                      image_paths: [...new Set([...(s.image_paths || []), u])],
                    }));
                    setImageUrlInput('');
                  }}
                >
                  Add image URL
                </button>
              </div>
              {productDraft.image_paths.length > 0 && (
                <div className="admin-images-preview">
                  {productDraft.image_paths.map((p) => (
                    <div key={p} className="image-item">
                      <img src={p} alt="product" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px' }} />
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => removeImage(p)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <p className="muted small">Total {productDraft.image_paths.length} image(s)</p>
                </div>
              )}
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeEditModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {busy ? 'Saving...' : 'Update product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
