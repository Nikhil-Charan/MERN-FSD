import { useEffect, useState } from 'react';
import { Boxes, ClipboardCheck, Computer, PackagePlus, Pencil, RefreshCw, Search, Trash2, Wrench, X } from 'lucide-react';
import './App.css';

const API = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/assets`;
const statuses = ['Available', 'Assigned', 'Maintenance', 'Retired'];
const categories = ['Laptop', 'Desktop', 'Mobile', 'Monitor', 'Peripheral', 'Network', 'Other'];
const blank = { assetTag: '', name: '', category: 'Laptop', serialNumber: '', status: 'Available', assignedTo: '', department: '', purchaseDate: '', warrantyExpiry: '', notes: '' };

async function request(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

const Status = ({ value }) => <span className={`status ${value.toLowerCase()}`}>{value}</span>;

export default function App() {
  const [assets, setAssets] = useState([]);
  const [summary, setSummary] = useState({ total: 0, Available: 0, Assigned: 0, Maintenance: 0, Retired: 0 });
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadAssets(page = 1, term = search, selected = status) {
    setLoading(true); setError('');
    try {
      const query = new URLSearchParams({ page: String(page), limit: '8', search: term, status: selected });
      const data = await request(`${API}?${query}`);
      setAssets(data.assets); setPagination(data.pagination); setSummary(data.summary);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }
  useEffect(() => { loadAssets(1, '', ''); }, []);
  useEffect(() => { const timer = setTimeout(() => loadAssets(1), 350); return () => clearTimeout(timer); }, [search, status]);
  const change = (key, value) => setForm(old => ({ ...old, [key]: value, ...(key === 'status' && value !== 'Assigned' ? { assignedTo: '' } : {}) }));
  function addAsset() { setEditingId(null); setForm(blank); setError(''); setShowForm(true); }
  function editAsset(asset) { setEditingId(asset._id); setForm({ ...blank, ...asset, purchaseDate: asset.purchaseDate?.slice(0, 10) || '', warrantyExpiry: asset.warrantyExpiry?.slice(0, 10) || '' }); setError(''); setShowForm(true); }
  async function submit(event) {
    event.preventDefault(); setError(''); setNotice('');
    const payload = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]));
    try { await request(editingId ? `${API}/${editingId}` : API, { method: editingId ? 'PATCH' : 'POST', body: JSON.stringify(payload) }); setShowForm(false); setNotice(editingId ? 'Asset updated successfully.' : 'Asset added successfully.'); await loadAssets(1); } catch (err) { setError(err.message); }
  }
  async function remove(id) {
    if (!window.confirm('Delete this asset record? This cannot be undone.')) return;
    try { await request(`${API}/${id}`, { method: 'DELETE' }); setNotice('Asset deleted successfully.'); await loadAssets(assets.length === 1 && pagination.page > 1 ? pagination.page - 1 : pagination.page); } catch (err) { setError(err.message); }
  }
  return <div className="app">
    <aside className="sidebar"><div className="brand"><div className="brand-icon"><Boxes /></div><div><h2>AssetTrack</h2><span>Internal Management</span></div></div><div className="nav-label">WORKSPACE</div><div className="nav-item active"><ClipboardCheck size={19}/>Asset Inventory</div><div className="nav-item"><Computer size={19}/>Assignments</div><div className="sidebar-bottom"><Computer size={19}/><div><strong>Operations Console</strong><span>Asset administrator</span></div></div></aside>
    <main className="main"><header className="topbar"><div><p className="breadcrumb">Workspace / Asset inventory</p><h1>Internal Asset Tracking</h1><p className="subtitle">Keep company equipment visible, assigned, and ready to use.</p></div><button className="primary-btn" onClick={addAsset}><PackagePlus size={18}/>Add Asset</button></header>
      {error && <div className="alert error">{error}<button onClick={() => setError('')}><X size={16}/></button></div>}{notice && <div className="alert success">{notice}<button onClick={() => setNotice('')}><X size={16}/></button></div>}
      <section className="stats"><Stat icon={<Boxes/>} color="purple" label="Total assets" value={summary.total}/><Stat icon={<ClipboardCheck/>} color="green" label="Currently assigned" value={summary.Assigned}/><Stat icon={<Wrench/>} color="orange" label="In maintenance" value={summary.Maintenance}/></section>
      <section className="table-card"><div className="table-heading"><div><h2>Asset Inventory</h2><p>Manage equipment, ownership, and lifecycle status.</p></div><div className="toolbar"><div className="search-box"><Search size={18}/><input placeholder="Search tag, asset, person..." value={search} onChange={e => setSearch(e.target.value)}/><button title="Refresh" onClick={() => loadAssets()}><RefreshCw size={17}/></button></div><select className="filter" value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{statuses.map(x => <option key={x}>{x}</option>)}</select></div></div>
        <div className="table-wrap"><table><thead><tr><th>ASSET</th><th>CATEGORY</th><th>ASSIGNED TO</th><th>DEPARTMENT</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{loading ? <Empty text="Loading assets..."/> : assets.length === 0 ? <Empty text="No assets found. Add your first asset to get started."/> : assets.map(asset => <tr key={asset._id}><td><div className="asset-cell"><div className="asset-avatar">{(asset.category || 'Other')[0]}</div><div><strong>{asset.name}</strong><span>{asset.assetTag}{asset.serialNumber ? ` · ${asset.serialNumber}` : ''}</span></div></div></td><td>{asset.category}</td><td>{asset.assignedTo || '—'}</td><td>{asset.department || '—'}</td><td><Status value={asset.status}/></td><td><div className="actions"><button className="edit-btn" onClick={() => editAsset(asset)}><Pencil size={16}/></button><button className="delete-btn" onClick={() => remove(asset._id)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>
        <div className="pagination"><span>Showing {assets.length} of {pagination.total} assets</span><div><button disabled={pagination.page <= 1 || loading} onClick={() => loadAssets(pagination.page - 1)}>Previous</button><span>{pagination.page} / {Math.max(pagination.pages, 1)}</span><button disabled={pagination.page >= pagination.pages || loading} onClick={() => loadAssets(pagination.page + 1)}>Next</button></div></div></section>
      {showForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}><form className="modal" onSubmit={submit}><div className="modal-heading"><div><h2>{editingId ? 'Edit Asset' : 'Add New Asset'}</h2><p>Record equipment details and assignment information.</p></div><button type="button" className="close-btn" onClick={() => setShowForm(false)}><X/></button></div><div className="form-grid"><Field label="Asset tag"><input required maxLength="30" placeholder="IT-LAP-001" value={form.assetTag} onChange={e => change('assetTag', e.target.value)}/></Field><Field label="Asset name"><input required minLength="2" maxLength="100" placeholder="Dell Latitude 5440" value={form.name} onChange={e => change('name', e.target.value)}/></Field><Field label="Category"><select value={form.category} onChange={e => change('category', e.target.value)}>{categories.map(x => <option key={x}>{x}</option>)}</select></Field><Field label="Serial number"><input maxLength="80" placeholder="Optional" value={form.serialNumber} onChange={e => change('serialNumber', e.target.value)}/></Field><Field label="Status"><select value={form.status} onChange={e => change('status', e.target.value)}>{statuses.map(x => <option key={x}>{x}</option>)}</select></Field><Field label="Department"><input maxLength="80" placeholder="Engineering" value={form.department} onChange={e => change('department', e.target.value)}/></Field><Field label="Purchase date"><input type="date" value={form.purchaseDate} onChange={e => change('purchaseDate', e.target.value)}/></Field><Field label="Warranty expiry"><input type="date" value={form.warrantyExpiry} onChange={e => change('warrantyExpiry', e.target.value)}/></Field></div>{form.status === 'Assigned' && <Field label="Assigned to"><input required maxLength="80" placeholder="Employee name" value={form.assignedTo} onChange={e => change('assignedTo', e.target.value)}/></Field>}<Field label="Notes"><textarea maxLength="500" placeholder="Condition, accessories, or other notes" value={form.notes} onChange={e => change('notes', e.target.value)}/></Field><div className="modal-actions"><button type="button" className="cancel-btn" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-btn">{editingId ? 'Save Changes' : 'Add Asset'}</button></div></form></div>}</main></div>;
}
function Stat({ icon, color, label, value }) { return <div className="stat-card"><div className={`stat-icon ${color}`}>{icon}</div><div><span>{label}</span><h2>{value}</h2></div></div>; }
function Empty({ text }) { return <tr><td colSpan="6" className="empty">{text}</td></tr>; }
function Field({ label, children }) { return <div className="field"><label>{label}</label>{children}</div>; }
