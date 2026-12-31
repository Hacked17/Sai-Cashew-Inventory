import { useEffect, useMemo, useState } from 'react'
import { LayoutDashboard, ShoppingCart, Package, Factory, Boxes, BarChart3, Settings, Plus, RefreshCw, Leaf, Menu, X } from 'lucide-react'
import { api, isApiConfigured } from './api'

const PRODUCTS = ['Polish kaju','Saal vale kaju','Khara kaju','Roasted salted','Pudina mirchi','Periperi kaju','Masala kaju','Mix flavour','Kaju modak','Tukada kaju','Pakali kaju','Garam masala kaju']
const STAGES = ['Raw Kaju Received','Boiling','Kaju Cutting','Sorting','Peeling','Oven','Grading','Sorting','Packing']
const nav = [
  ['Dashboard',LayoutDashboard],['Sales',ShoppingCart],['Raw Inventory',Package],
  ['Processing',Factory],['Finished Stock',Boxes],['Reports',BarChart3],['Settings',Settings]
]
const today = () => new Date().toISOString().slice(0,10)
const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(Number(n||0))
const kg = n => `${Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2})} kg`

function App() {
  const [page,setPage] = useState('Dashboard')
  const [data,setData] = useState({dashboard:{},sales:[],raw:[],processing:[],finished:[],reports:{}})
  const [loading,setLoading] = useState(false)
  const [message,setMessage] = useState('')
  const [mobileOpen,setMobileOpen] = useState(false)
  const [sale,setSale] = useState({date:today(),product:PRODUCTS[0],quantity:'',price:''})
  const [rawQty,setRawQty] = useState('')
  const [stage,setStage] = useState({date:today(),stage:STAGES[1],input:'',output:''})
  const [finished,setFinished] = useState({date:today(),product:PRODUCTS[0],quantity:''})

  async function refresh() {
    setLoading(true); setMessage('')
    try {
      const result = await api('getAllData')
      setData(result || {dashboard:{},sales:[],raw:[],processing:[],finished:[],reports:{}})
    } catch(e) { setMessage(e.message) }
    finally { setLoading(false) }
  }
  useEffect(()=>{ refresh() },[])
  async function submit(action,payload,reset) {
    setLoading(true); setMessage('')
    try { await api(action,payload); setMessage('Saved successfully.'); if(reset) reset(); await refresh() }
    catch(e) { setMessage(e.message) }
    finally { setLoading(false) }
  }
  const d = data.dashboard || {}
  const sold = useMemo(()=>data.sales||[],[data.sales])
  const stock = useMemo(()=>data.finished||[],[data.finished])
  const totalStock = stock.reduce((a,x)=>a+Number(x.availableKg||0),0)
  const totalSold = sold.reduce((a,x)=>a+Number(x.quantityKg||0),0)

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?'open':''}`}>
      <div className="brand"><div className="brand-mark"><Leaf size={23}/></div><div><b>Shri Sai</b><small>Cashew Products</small></div><button className="close-mobile" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="nav-label">WORKSPACE</div>
      {nav.map(([name,Icon])=><button key={name} className={`nav-item ${page===name?'active':''}`} onClick={()=>{setPage(name);setMobileOpen(false)}}><Icon size={18}/><span>{name}</span></button>)}
      <div className="sidebar-foot"><span className="status-dot"/> Inventory workspace</div>
    </aside>
    {mobileOpen && <div className="scrim" onClick={()=>setMobileOpen(false)}/>}
    <main className="main">
      <header className="topbar"><button className="menu-btn" onClick={()=>setMobileOpen(true)}><Menu/></button><div><span className="eyebrow">BUSINESS MANAGEMENT</span><h1>{page}</h1></div><button className="refresh" onClick={refresh} disabled={loading}><RefreshCw size={16}/> Refresh</button></header>
      {message && <div className={`notice ${message.includes('successfully')?'ok':''}`}>{message}</div>}
      {loading && <div className="loading-line"/>}
      {page==='Dashboard' && <Dashboard d={d} totalStock={totalStock} totalSold={totalSold} sales={sold} stock={stock}/>}
      {page==='Sales' && <section className="panel"><div className="panel-head"><div><h2>Add a sale</h2><p>Enter the quantity and selling price for this transaction.</p></div></div><form className="form-grid" onSubmit={e=>{e.preventDefault();submit('addSale',{date:sale.date,productName:sale.product,quantityKg:Number(sale.quantity),pricePerKg:Number(sale.price)},()=>setSale({...sale,quantity:'',price:''}))}}>
        <Field label="Date"><input type="date" value={sale.date} onChange={e=>setSale({...sale,date:e.target.value})}/></Field>
        <Field label="Product"><select value={sale.product} onChange={e=>setSale({...sale,product:e.target.value})}>{PRODUCTS.map(p=><option key={p}>{p}</option>)}</select></Field>
        <Field label="Quantity (KG)"><input required min="0.01" step="0.01" type="number" value={sale.quantity} onChange={e=>setSale({...sale,quantity:e.target.value})}/></Field>
        <Field label="Price per KG (₹)"><input required min="0.01" step="0.01" type="number" value={sale.price} onChange={e=>setSale({...sale,price:e.target.value})}/></Field>
        <div className="total-preview"><span>Total amount</span><strong>{money(Number(sale.quantity||0)*Number(sale.price||0))}</strong></div>
        <button className="primary" disabled={loading}><Plus size={17}/> Save sale</button>
      </form><DataTable title="Recent sales" rows={sold} columns={['date','productName','quantityKg','pricePerKg','totalAmount']}/></section>}
      {page==='Raw Inventory' && <section className="panel"><div className="panel-head"><div><h2>Receive raw cashews</h2><p>Record incoming raw material in kilograms.</p></div></div><form className="form-grid compact" onSubmit={e=>{e.preventDefault();submit('addRawStock',{date:today(),quantityKg:Number(rawQty)},()=>setRawQty(''))}}><Field label="Received quantity (KG)"><input required min="0.01" step="0.01" type="number" value={rawQty} onChange={e=>setRawQty(e.target.value)}/></Field><button className="primary"><Plus size={17}/> Add stock</button></form><div className="metric-grid"><Metric label="Available raw stock" value={kg(d.rawAvailableKg)}/><Metric label="Total received" value={kg(d.rawReceivedKg)}/></div><DataTable title="Raw stock history" rows={data.raw||[]} columns={['date','transactionType','quantityKg']}/></section>}
      {page==='Processing' && <section className="panel"><div className="panel-head"><div><h2>Processing entry</h2><p>Record input and output quantities for each stage.</p></div></div><form className="form-grid" onSubmit={e=>{e.preventDefault();submit('addProcessing',{date:stage.date,stage:stage.stage,inputKg:Number(stage.input),outputKg:Number(stage.output)},()=>setStage({...stage,input:'',output:''}))}}><Field label="Date"><input type="date" value={stage.date} onChange={e=>setStage({...stage,date:e.target.value})}/></Field><Field label="Processing stage"><select value={stage.stage} onChange={e=>setStage({...stage,stage:e.target.value})}>{STAGES.map((s,i)=><option key={`${s}-${i}`} value={s}>{i+1}. {s}</option>)}</select></Field><Field label="Input quantity (KG)"><input required type="number" min="0" step="0.01" value={stage.input} onChange={e=>setStage({...stage,input:e.target.value})}/></Field><Field label="Output quantity (KG)"><input required type="number" min="0" step="0.01" value={stage.output} onChange={e=>setStage({...stage,output:e.target.value})}/></Field><button className="primary"><Plus size={17}/> Save processing</button></form><DataTable title="Processing history" rows={data.processing||[]} columns={['date','stage','inputKg','outputKg']}/></section>}
      {page==='Finished Stock' && <section className="panel"><div className="panel-head"><div><h2>Add finished product stock</h2><p>Enter packed product quantities manually.</p></div></div><form className="form-grid" onSubmit={e=>{e.preventDefault();submit('addFinishedStock',{date:finished.date,productName:finished.product,quantityKg:Number(finished.quantity)},()=>setFinished({...finished,quantity:''}))}}><Field label="Date"><input type="date" value={finished.date} onChange={e=>setFinished({...finished,date:e.target.value})}/></Field><Field label="Product"><select value={finished.product} onChange={e=>setFinished({...finished,product:e.target.value})}>{PRODUCTS.map(p=><option key={p}>{p}</option>)}</select></Field><Field label="Quantity added (KG)"><input required min="0.01" step="0.01" type="number" value={finished.quantity} onChange={e=>setFinished({...finished,quantity:e.target.value})}/></Field><button className="primary"><Plus size={17}/> Add finished stock</button></form><div className="stock-grid">{PRODUCTS.map(p=>{const item=stock.find(x=>x.productName===p);return <div className="stock-card" key={p}><span>{p}</span><b>{kg(item?.availableKg||0)}</b></div>})}</div></section>}
      {page==='Reports' && <section className="panel"><div className="panel-head"><div><h2>Business reports</h2><p>Summary calculated from saved records.</p></div></div><div className="metric-grid"><Metric label="Total sales" value={money(d.totalRevenue)}/><Metric label="Quantity sold" value={kg(totalSold)}/><Metric label="Finished stock" value={kg(totalStock)}/></div><DataTable title="Product-wise sales" rows={data.reports?.productSales||[]} columns={['productName','quantityKg','totalAmount']}/><button className="secondary" onClick={()=>downloadCSV(sold)}>Export sales CSV</button></section>}
      {page==='Settings' && <section className="panel"><h2>Settings</h2><p className="muted">Google Sheets is the central database for this application.</p><div className="setting-row"><span>API connection</span><b>{isApiConfigured()?'Configured':'Not configured'}</b></div><div className="setting-row"><span>Spreadsheet</span><a href="https://docs.google.com/spreadsheets/d/1oQDuhGnJtATn_2Hv0fs9Mbd6ycJ16X0fzu7Qndq7lHc/edit" target="_blank" rel="noreferrer">Open Google Sheet ↗</a></div><p className="hint">The published app connects through your restricted Google Apps Script deployment.</p></section>}
      <footer>Shri Sai Cashew Products <span>Inventory & Sales Management</span></footer>
    </main>
  </div>
}

function Field({label,children}){return <label className="field"><span>{label}</span>{children}</label>}
function Metric({label,value,icon:Icon}){return <div className="metric"><span>{label}</span><strong>{value??'—'}</strong></div>}
function Dashboard({d,totalStock,totalSold,sales,stock}) {
  const month = d.monthlySales || []
  return <><div className="welcome"><div><span className="eyebrow">OVERVIEW</span><h2>Good business starts with a clear picture.</h2><p>Here is your current business snapshot.</p></div><div className="welcome-icon"><Leaf size={34}/></div></div>
    <div className="metric-grid"><Metric label="Today's sales" value={money(d.todayRevenue)}/><Metric label="This month's sales" value={money(d.monthRevenue)}/><Metric label="Quantity sold" value={kg(totalSold)}/><Metric label="Raw stock available" value={kg(d.rawAvailableKg)}/><Metric label="Finished stock" value={kg(totalStock)}/></div>
    <div className="panel chart-panel"><div className="panel-head"><div><h2>Monthly sales</h2><p>Revenue trend based on saved sales records.</p></div></div>{month.length?<div className="chart">{/* chart rendered below */}<SalesChart data={month}/></div>:<div className="empty">No sales data yet. Add a sale to begin tracking your business.</div>}</div>
    <div className="panel"><div className="panel-head"><div><h2>Finished stock snapshot</h2><p>Available quantity by product.</p></div></div><div className="stock-grid">{stock.slice(0,12).map(x=><div className="stock-card" key={x.productName}><span>{x.productName}</span><b>{kg(x.availableKg)}</b></div>)}{!stock.length&&<div className="empty">No finished stock recorded yet.</div>}</div></div>
  </>
}
function SalesChart({data}){const {ResponsiveContainer,LineChart,Line,XAxis,YAxis,Tooltip,CartesianGrid}=window.__unused||{};return <div className="chart-fallback">{data.map((x,i)=><div key={i}><span>{x.month}</span><b>{money(x.revenue)}</b></div>)}</div>}
function DataTable({title,rows,columns}){return <div className="table-wrap"><h3>{title}</h3>{!rows?.length?<div className="empty small">No records available.</div>:<table><thead><tr>{columns.map(c=><th key={c}>{c.replace(/([A-Z])/g,' $1').replace(/^./,s=>s.toUpperCase())}</th>)}</tr></thead><tbody>{rows.slice(0,100).map((r,i)=><tr key={r.transactionId||i}>{columns.map(c=><td key={c}>{c.toLowerCase().includes('amount')||c.toLowerCase().includes('price')?money(r[c]):r[c]??'—'}</td>)}</tr>)}</tbody></table>}</div>}
function downloadCSV(rows){if(!rows?.length)return;const cols=Object.keys(rows[0]);const csv=[cols.join(','),...rows.map(r=>cols.map(c=>JSON.stringify(r[c]??'')).join(','))].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='shri-sai-sales.csv';a.click();URL.revokeObjectURL(a.href)}
export default App