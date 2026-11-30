import React, { useEffect, useMemo, useState } from "react";
import { Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowRight, ShoppingBag, Plus, Minus, Trash2, Menu, X, CakeSlice, Instagram, MessageCircle, LockKeyhole, LayoutDashboard, Package, ClipboardList, Settings, LogOut, CheckCircle2, XCircle, Pencil, Search, Upload, RefreshCw } from "lucide-react";
import { supabase, requireSupabase } from "./supabase";

const money = n => new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(Number(n||0));
const fallbackProducts = [
 {id:"sample-1",name:"Velvet Rose",description:"A tender red velvet sponge layered with silky cream cheese frosting.",price:28500,category:"Signature Cakes",serving_size:"6–8 servings",available:true,image_url:"https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=1000&q=85"},
 {id:"sample-2",name:"Pistachio Cloud",description:"Delicate vanilla sponge, pistachio cream and a whisper of rose.",price:32000,category:"Signature Cakes",serving_size:"6–8 servings",available:true,image_url:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85"},
 {id:"sample-3",name:"Midnight Chocolate",description:"Deep cocoa layers, dark chocolate ganache and chocolate curls.",price:35000,category:"Signature Cakes",serving_size:"8–10 servings",available:true,image_url:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1000&q=85"}
];

function App(){
 const [products,setProducts]=useState([]);
 const [settings,setSettings]=useState({whatsapp_number:""});
 const [cart,setCart]=useState(()=>JSON.parse(localStorage.getItem("sweetbites-cart")||"[]"));
 const [loading,setLoading]=useState(true);
 const [toast,setToast]=useState("");
 const location=useLocation();
 useEffect(()=>{localStorage.setItem("sweetbites-cart",JSON.stringify(cart));},[cart]);
 useEffect(()=>{loadStore();},[]);
 async function loadStore(){
   try{
     if(!supabase){setProducts(fallbackProducts);setLoading(false);return;}
     const [{data:p,error:pe},{data:s,error:se}]=await Promise.all([
       supabase.from("products").select("*").eq("available",true).order("created_at",{ascending:false}),
       supabase.from("store_settings").select("*").limit(1).maybeSingle()
     ]);
     if(pe) throw pe;
     setProducts(p||[]);
     if(!se&&s)setSettings(s);
   }catch(e){console.error(e);setProducts(fallbackProducts);}
   finally{setLoading(false);}
 }
 function add(item){setCart(old=>{const found=old.find(x=>x.id===item.id);return found?old.map(x=>x.id===item.id?{...x,quantity:x.quantity+1}:x):[...old,{...item,quantity:1}];});setToast("Added to your bag");setTimeout(()=>setToast(""),2200);}
 function updateQty(id,delta){setCart(old=>old.map(x=>x.id===id?{...x,quantity:Math.max(1,x.quantity+delta)}:x));}
 function remove(id){setCart(old=>old.filter(x=>x.id!==id));}
 const count=cart.reduce((n,x)=>n+x.quantity,0);
 const subtotal=cart.reduce((n,x)=>n+x.price*x.quantity,0);
 const cartProps={cart,setCart,updateQty,remove,subtotal,settings,setToast,refresh:loadStore};
 return <><Routes>
   <Route path="/" element={<Home products={products} loading={loading} add={add} count={count} settings={settings}/>}/>
   <Route path="/bag" element={<Cart {...cartProps}/>}/>
   <Route path="/checkout" element={<Checkout {...cartProps}/>}/>
   <Route path="/order-success" element={<OrderSuccess/>}/>
   <Route path="/studio-control-portal" element={<Admin/>}/>
   <Route path="/studio-control-portal/*" element={<Admin/>}/>
   <Route path="*" element={<Home products={products} loading={loading} add={add} count={count} settings={settings}/>}/>
 </Routes>
 {toast&&<div className="toast">{toast}</div>}
 </>;
}

function Header({count=0}){
 const [open,setOpen]=useState(false);
 return <header className="header"><div className="nav-wrap">
  <Link to="/" className="brand"><span className="brand-mark"><CakeSlice size={22}/></span><span>sweetbites<small>PATISSERIE</small></span></Link>
  <nav className={open?"nav open":"nav"}><a href="/#menu" onClick={()=>setOpen(false)}>The Menu</a><a href="/#bespoke" onClick={()=>setOpen(false)}>Bespoke Cakes</a><a href="/#story" onClick={()=>setOpen(false)}>Our Story</a></nav>
  <div className="nav-actions"><Link to="/bag" className="bag-link"><ShoppingBag size={18}/> <span>Bag</span><b>{count}</b></Link><button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button></div>
 </div></header>
}
function Home({products,loading,add,count,settings}){
 return <><Header count={count}/><main>
  <section className="hero"><div className="hero-copy"><span className="eyebrow">THE ART OF CELEBRATION</span><h1>Artisanal cakes,<br/><em>crafted for</em> celebrations.</h1><p>Thoughtfully baked, beautifully finished, and made to turn life's sweetest moments into lasting memories.</p><a className="btn" href="#menu">Explore signature menu <ArrowRight size={17}/></a><div className="hero-note"><span className="tiny-line"></span> SMALL BATCH · MADE WITH LOVE</div></div><div className="hero-image"><img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1400&q=90" alt="Elegant celebration cake"/><div className="image-caption">A little sweetness goes a long way.</div></div></section>
  <section className="intro" id="story"><span className="eyebrow">A SWEETER KIND OF SPECIAL</span><h2>Made with intention.<br/><em>Remembered forever.</em></h2><p>At Sweetbites, every cake begins with good ingredients, patient hands and a love for bringing people together.</p></section>
  <section className="menu-section" id="menu"><div className="section-heading"><div><span className="eyebrow">FROM OUR KITCHEN</span><h2>The signature <em>menu</em></h2></div><span className="section-aside">01 — OUR FAVOURITES</span></div>
   {loading?<div className="loading">Preparing something sweet…</div>:<div className="product-grid">{products.map((p,i)=><article className="product-card" key={p.id}><div className="product-photo"><img src={p.image_url||fallbackProducts[i%3].image_url} alt={p.name}/><span className="product-index">0{i+1}</span></div><div className="product-meta"><div><h3>{p.name}</h3><p>{p.description}</p><small>{p.serving_size||"Made to order"}</small></div><strong>{money(p.price)}</strong></div><button className="text-btn" onClick={()=>add(p)}>Add to bag <Plus size={16}/></button></article>)}</div>}
  </section>
  <section className="bespoke" id="bespoke"><div className="bespoke-image"><img src="https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=1200&q=85" alt="Bespoke celebration cake"/></div><div className="bespoke-copy"><span className="eyebrow">MADE JUST FOR YOU</span><h2>For the moments<br/><em>that deserve more.</em></h2><p>Wedding days, milestone birthdays and once-in-a-lifetime celebrations call for something truly personal. Tell us your vision and let us make it delicious.</p><a className="btn btn-light" href={settings.whatsapp_number?`https://wa.me/${settings.whatsapp_number.replace(/\D/g,"")}?text=${encodeURIComponent("Hello Sweetbites Patisserie, I would like to enquire about a bespoke cake.")}`:"#menu"} target="_blank" rel="noreferrer">Enquire about a bespoke cake <ArrowRight size={17}/></a></div></section>
  <section className="closing"><span className="eyebrow">A BOX FULL OF JOY</span><h2>Something lovely<br/><em>is always baking.</em></h2><a className="btn" href="#menu">Find your favourite <ArrowRight size={17}/></a></section>
 </main><Footer/></>
}
function Footer(){return <footer className="footer"><div className="footer-top"><Link to="/" className="brand brand-footer"><span className="brand-mark"><CakeSlice size={22}/></span><span>sweetbites<small>PATISSERIE</small></span></Link><p>Artisanal cakes, crafted for celebrations.</p><a href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram/></a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Sweetbites Patisserie</span><span>BAKED WITH INTENTION IN NIGERIA</span></div></footer>}
function Cart({cart,updateQty,remove,subtotal}){
 return <><Header count={cart.reduce((n,x)=>n+x.quantity,0)}/><main className="page-shell"><div className="breadcrumb"><Link to="/">Home</Link> / Your bag</div><div className="page-title"><span className="eyebrow">A LITTLE SOMETHING FOR LATER</span><h1>Your <em>bag.</em></h1><p>{cart.length} lovely {cart.length===1?"choice":"choices"} selected</p></div>
 {cart.length===0?<div className="empty"><ShoppingBag size={34}/><h2>Your bag is waiting.</h2><p>Find something lovely from our signature menu.</p><Link className="btn" to="/#menu">Explore the menu <ArrowRight size={16}/></Link></div>:<div className="cart-layout"><div className="cart-items">{cart.map(x=><div className="cart-row" key={x.id}><img src={x.image_url} alt={x.name}/><div className="cart-info"><h3>{x.name}</h3><p>{x.serving_size||"Made to order"}</p><strong>{money(x.price)}</strong><div className="qty"><button onClick={()=>updateQty(x.id,-1)}><Minus size={14}/></button><span>{x.quantity}</span><button onClick={()=>updateQty(x.id,1)}><Plus size={14}/></button></div></div><button className="remove" onClick={()=>remove(x.id)} aria-label="Remove item"><Trash2 size={17}/></button></div>)}</div><aside className="summary"><span className="eyebrow">ORDER SUMMARY</span><div className="summary-line"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div className="summary-line"><span>Delivery</span><span>Calculated at checkout</span></div><div className="summary-total"><span>Estimated total</span><strong>{money(subtotal)}</strong></div><Link className="btn full" to="/checkout">Continue to checkout <ArrowRight size={17}/></Link><Link className="continue" to="/#menu">Continue browsing</Link></aside></div>}
 </main><Footer/></>
}
function Checkout({cart,setCart,subtotal,settings}){
 const [form,setForm]=useState({name:"",email:"",phone:"",delivery_method:"delivery",delivery_date:"",delivery_time:"",address:"",notes:""});
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 const nav=useNavigate();
 const change=e=>setForm({...form,[e.target.name]:e.target.value});
 async function submit(e){
  e.preventDefault();setError("");
  if(!cart.length)return setError("Your bag is empty.");
  if(!supabase)return setError("The store database is not configured yet. Please contact the store.");
  setBusy(true);
  try{
   const response = await fetch("/.netlify/functions/create-order", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({customer:form,items:cart.map(x=>({product_id:x.id,quantity:x.quantity}))})
   });
   const data = await response.json();
   if (!response.ok || data?.error) throw new Error(data?.error || "Unable to place your order.");
   localStorage.setItem("sweetbites-last-order",JSON.stringify(data));
   setCart([]);nav("/order-success");
  }catch(err){setError(err.message||"We couldn't place your order. Please try again.");}
  finally{setBusy(false);}
 }
 return <><Header count={cart.reduce((n,x)=>n+x.quantity,0)}/><main className="page-shell"><div className="breadcrumb"><Link to="/">Home</Link> / <Link to="/bag">Your bag</Link> / Checkout</div><div className="page-title"><span className="eyebrow">JUST A FEW DETAILS</span><h1>Make it <em>yours.</em></h1><p>Tell us where and when to deliver a little happiness.</p></div>
 {cart.length===0?<div className="empty"><h2>Your bag is empty.</h2><Link className="btn" to="/">Browse cakes</Link></div>:<div className="checkout-layout"><form className="checkout-form" onSubmit={submit}><h2>Your details</h2><div className="field-grid"><label>Full name<input name="name" required value={form.name} onChange={change}/></label><label>Email address<input name="email" type="email" required value={form.email} onChange={change}/></label><label>WhatsApp / phone number<input name="phone" required value={form.phone} onChange={change}/></label><label>Delivery method<select name="delivery_method" value={form.delivery_method} onChange={change}><option value="delivery">Delivery</option><option value="pickup">Store pickup</option></select></label><label>Delivery date<input name="delivery_date" type="date" min={new Date().toISOString().slice(0,10)} required value={form.delivery_date} onChange={change}/></label><label>Preferred time<input name="delivery_time" type="time" required value={form.delivery_time} onChange={change}/></label><label className="wide">Delivery address<textarea name="address" required={form.delivery_method==="delivery"} value={form.address} onChange={change} placeholder="Enter full delivery address"/></label><label className="wide">Special instructions<textarea name="notes" value={form.notes} onChange={change} placeholder="Flavour notes, message on cake, or anything else…"/></label></div>{error&&<p className="error">{error}</p>}<button className="btn" disabled={busy}>{busy?"Placing order…":"Place order"} <ArrowRight size={17}/></button><p className="fineprint">Your order is saved securely before WhatsApp opens. The team will contact you to confirm availability and delivery arrangements.</p></form><aside className="summary"><span className="eyebrow">YOUR ORDER</span>{cart.map(x=><div className="summary-line" key={x.id}><span>{x.quantity} × {x.name}</span><strong>{money(x.price*x.quantity)}</strong></div>)}<div className="summary-total"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><p className="fineprint">Delivery charges, if applicable, will be confirmed by the team.</p></aside></div>}
 </main><Footer/></>
}
function OrderSuccess(){
 const [order]=useState(()=>JSON.parse(localStorage.getItem("sweetbites-last-order")||"null"));
 const [settings,setSettings]=useState({whatsapp_number:""});
 useEffect(()=>{if(supabase)supabase.from("store_settings").select("*").limit(1).maybeSingle().then(({data})=>data&&setSettings(data));},[]);
 if(!order)return <><Header/><main className="page-shell"><div className="empty"><h2>Order received?</h2><p>We couldn't find the order details in this browser.</p><Link className="btn" to="/">Return home</Link></div></main></>;
 const msg=`SWEETBITES PATISSERIE — NEW CUSTOMER ORDER\nOrder Reference: ${order.orderReference}\nCustomer: ${order.customerName}\nPhone: ${order.customerPhone}\nEmail: ${order.customerEmail}\n\nORDER DETAILS:\n${order.items.map(x=>`${x.quantity} x ${x.name} — ${money(x.lineTotal)}`).join("\n")}\nSubtotal: ${money(order.subtotal)}\nTOTAL: ${money(order.total)}\n\nDELIVERY INFORMATION:\nMethod: ${order.deliveryMethod}\nDate: ${order.deliveryDate}\nTime: ${order.deliveryTime}\nAddress: ${order.deliveryAddress||"Store pickup"}\nNotes: ${order.notes||"None"}\n\nPlease confirm receipt of this order.`;
 const number=(settings.whatsapp_number||"").replace(/\D/g,"");
 return <><Header/><main className="page-shell"><div className="success-panel"><CheckCircle2 size={48}/><span className="eyebrow">THANK YOU FOR CHOOSING US</span><h1>Your order is <em>in.</em></h1><p>We've saved your order. Send the details to our team on WhatsApp so we can confirm availability and arrangements.</p><div className="order-ref">ORDER REFERENCE <strong>{order.orderReference}</strong></div>{number?<a className="btn" href={`https://wa.me/${number}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer"><MessageCircle size={18}/> Send order via WhatsApp</a>:<p className="error">WhatsApp ordering is not configured yet. Please contact the store.</p>}<Link className="continue" to="/">Back to the patisserie</Link></div></main><Footer/></>
}

function Admin(){
 const [session,setSession]=useState(null),[checking,setChecking]=useState(true),[tab,setTab]=useState("overview"),[orders,setOrders]=useState([]),[products,setProducts]=useState([]),[settings,setSettings]=useState({whatsapp_number:"",business_email:""}),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[search,setSearch]=useState("");
 const [editing,setEditing]=useState(null),[editorOpen,setEditorOpen]=useState(false),[productForm,setProductForm]=useState({name:"",description:"",price:"",category:"Signature Cakes",serving_size:"",available:true,image_url:""});
 const [login,setLogin]=useState({email:"",password:""}),[loginError,setLoginError]=useState("");
 useEffect(()=>{if(!supabase){setChecking(false);return;}supabase.auth.getSession().then(({data})=>{setSession(data.session);setChecking(false);});const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>subscription.unsubscribe();},[]);
 useEffect(()=>{if(session)loadAdmin();},[session]);
 async function loadAdmin(){
  setBusy(true);try{
   const [{data:o,error:oe},{data:p,error:pe},{data:s,error:se}]=await Promise.all([
    supabase.from("orders").select("*,order_items(*)").order("created_at",{ascending:false}),
    supabase.from("products").select("*").order("created_at",{ascending:false}),
    supabase.from("store_settings").select("*").limit(1).maybeSingle()
   ]);
   if(oe)throw oe;if(pe)throw pe;
   setOrders(o||[]);setProducts(p||[]);if(s)setSettings(s);
  }catch(e){setNotice(e.message);}finally{setBusy(false);}
 }
 async function signIn(e){e.preventDefault();setLoginError("");const {error}=await supabase.auth.signInWithPassword(login);if(error)setLoginError(error.message);}
 async function signOut(){await supabase.auth.signOut();setSession(null);}
 async function changeStatus(order,status){
  if(status==="cancelled"&&!window.confirm(`Cancel order ${order.order_reference}?`))return;
  try{
   const {data:{session:s}}=await supabase.auth.getSession();
   const res=await fetch("/.netlify/functions/update-order-status",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${s.access_token}`},body:JSON.stringify({orderId:order.id,status})});
   const data=await res.json();if(!res.ok)throw new Error(data.error||"Could not update order");
   setNotice(data.emailStatus==="sent"?"Order updated and email accepted by Gmail.":`Order updated. Email status: ${data.emailStatus||"unknown"}.`);
   loadAdmin();
  }catch(e){setNotice(e.message);}
 }
 function resetProduct(p=null){setEditorOpen(true);setEditing(p?.id||null);setProductForm(p?{...p,price:String(p.price)}:{name:"",description:"",price:"",category:"Signature Cakes",serving_size:"",available:true,image_url:""});setTab("products");}
 async function saveProduct(e){
  e.preventDefault();try{
   const payload={name:productForm.name.trim(),description:productForm.description.trim(),price:Number(productForm.price),category:productForm.category,serving_size:productForm.serving_size,available:productForm.available,image_url:productForm.image_url};
   if(!payload.name||!Number.isFinite(payload.price)||payload.price<0)throw new Error("Enter a product name and valid price.");
   const q=editing?supabase.from("products").update(payload).eq("id",editing):supabase.from("products").insert(payload);
   const {error}=await q;if(error)throw error;setNotice("Product saved.");setEditing(null);setEditorOpen(false);loadAdmin();
  }catch(e){setNotice(e.message);}
 }
 async function deleteProduct(p){if(!window.confirm(`Archive ${p.name}?`))return;const {error}=await supabase.from("products").update({available:false}).eq("id",p.id);setNotice(error?.message||"Product archived.");loadAdmin();}
 async function saveSettings(e){e.preventDefault();try{const {error}=await supabase.from("store_settings").upsert({...settings,id:settings.id||undefined},{onConflict:"id"});if(error)throw error;setNotice("Store settings updated.");}catch(e){setNotice(e.message);}}
 async function uploadImage(file){if(!file)return;try{const ext=file.name.split(".").pop(),path=`products/${crypto.randomUUID()}.${ext}`;const {error}=await supabase.storage.from("product-images").upload(path,file,{upsert:false});if(error)throw error;const {data}=supabase.storage.from("product-images").getPublicUrl(path);setProductForm(f=>({...f,image_url:data.publicUrl}));}catch(e){setNotice(e.message);}}
 if(checking)return <div className="admin-loading">Opening studio…</div>;
 if(!supabase)return <div className="login-screen"><div className="login-card"><CakeSlice/><h1>Studio access</h1><p>Supabase is not configured. Add the project URL and anon key to Netlify or your local .env file.</p></div></div>;
 if(!session)return <div className="login-screen"><form className="login-card" onSubmit={signIn}><div className="brand-mark"><CakeSlice/></div><span className="eyebrow">SWEETBITES PATISSERIE</span><h1>Studio <em>access.</em></h1><p>Sign in to manage your patisserie.</p><label>Email<input type="email" required value={login.email} onChange={e=>setLogin({...login,email:e.target.value})}/></label><label>Password<input type="password" required value={login.password} onChange={e=>setLogin({...login,password:e.target.value})}/></label>{loginError&&<p className="error">{loginError}</p>}<button className="btn full">Sign in <ArrowRight size={16}/></button></form></div>;
 const pending=orders.filter(x=>x.status==="pending").length,confirmed=orders.filter(x=>x.status==="confirmed").length,cancelled=orders.filter(x=>x.status==="cancelled").length,revenue=orders.filter(x=>["confirmed","completed"].includes(x.status)).reduce((n,x)=>n+Number(x.total||0),0);
 const filtered=orders.filter(o=>`${o.order_reference} ${o.customer_name} ${o.customer_email}`.toLowerCase().includes(search.toLowerCase()));
 return <div className="admin-shell"><aside className="admin-sidebar"><Link to="/" className="brand"><span className="brand-mark"><CakeSlice/></span><span>sweetbites<small>STUDIO</small></span></Link><div className="admin-label">WORKSPACE</div>{[["overview","Overview",LayoutDashboard],["orders","Orders",ClipboardList],["products","Products",Package],["settings","Store settings",Settings]].map(([id,label,Icon])=><button key={id} className={tab===id?"side-link active":"side-link"} onClick={()=>{setTab(id);setEditing(null);}}><Icon size={18}/>{label}{id==="orders"&&pending>0&&<b>{pending}</b>}</button>)}<div className="sidebar-bottom"><Link to="/" className="side-link"><ArrowRight size={17}/>View storefront</Link><button className="side-link" onClick={signOut}><LogOut size={17}/>Sign out</button></div></aside>
 <main className="admin-main"><div className="admin-top"><div><span className="eyebrow">SWEETBITES / STUDIO</span><h1>{tab==="overview"?"Good day.":tab==="orders"?"Order management":tab==="products"?"Your products":"Store settings"}</h1></div><div className="admin-user"><span className="avatar">{session.user.email?.[0]?.toUpperCase()}</span><span>{session.user.email}</span></div></div>
 {notice&&<div className="notice" onClick={()=>setNotice("")}>{notice}<X size={15}/></div>}
 {tab==="overview"&&<><div className="stat-grid">{[["Total orders",orders.length],["Awaiting action",pending],["Confirmed",confirmed],["Revenue",money(revenue)]].map(([l,v])=><div className="stat-card" key={l}><span>{l}</span><strong>{v}</strong></div>)}</div><div className="admin-section-head"><div><span className="eyebrow">THE LATEST</span><h2>Recent orders</h2></div><button className="outline-btn" onClick={()=>setTab("orders")}>All orders <ArrowRight size={15}/></button></div><OrderTable orders={orders.slice(0,6)} onStatus={changeStatus}/></>}
 {tab==="orders"&&<><div className="admin-section-head"><div><span className="eyebrow">{orders.length} ORDERS</span><h2>Every celebration, in one place.</h2></div><button className="outline-btn" onClick={loadAdmin}><RefreshCw size={15}/> Refresh</button></div><div className="searchbox"><Search size={17}/><input placeholder="Search order, customer or email…" value={search} onChange={e=>setSearch(e.target.value)}/></div><OrderTable orders={filtered} onStatus={changeStatus}/></>}
 {tab==="products"&&<><div className="admin-section-head"><div><span className="eyebrow">{products.length} PRODUCTS</span><h2>Made in our kitchen.</h2></div><button className="btn" onClick={()=>resetProduct()}>Add product <Plus size={16}/></button></div>{editorOpen?<form className="product-editor" onSubmit={saveProduct}><div className="editor-head"><h3>{editing?"Edit product":"New product"}</h3><button type="button" className="icon-btn" onClick={()=>{setEditing(null);setEditorOpen(false);setProductForm({name:"",description:"",price:"",category:"Signature Cakes",serving_size:"",available:true,image_url:""});}}><X/></button></div><div className="field-grid"><label>Product name<input required value={productForm.name} onChange={e=>setProductForm({...productForm,name:e.target.value})}/></label><label>Price (₦)<input required type="number" min="0" value={productForm.price} onChange={e=>setProductForm({...productForm,price:e.target.value})}/></label><label>Category<input value={productForm.category} onChange={e=>setProductForm({...productForm,category:e.target.value})}/></label><label>Serving size<input value={productForm.serving_size} onChange={e=>setProductForm({...productForm,serving_size:e.target.value})}/></label><label className="wide">Description<textarea value={productForm.description} onChange={e=>setProductForm({...productForm,description:e.target.value})}/></label><label className="wide">Image URL<input value={productForm.image_url} onChange={e=>setProductForm({...productForm,image_url:e.target.value})}/><span className="upload-line"><Upload size={15}/> Upload image <input type="file" accept="image/*" onChange={e=>uploadImage(e.target.files?.[0])}/></span></label><label className="check-label"><input type="checkbox" checked={productForm.available} onChange={e=>setProductForm({...productForm,available:e.target.checked})}/> Available on storefront</label></div><button className="btn">Save product</button></form>:null}<div className="admin-product-list">{products.map(p=><div className="admin-product" key={p.id}><img src={p.image_url||fallbackProducts[0].image_url}/><div><h3>{p.name}</h3><p>{p.category} · {p.serving_size}</p><strong>{money(p.price)}</strong><span className={p.available?"status confirmed":"status cancelled"}>{p.available?"Available":"Hidden"}</span></div><div className="row-actions"><button className="icon-btn" onClick={()=>resetProduct(p)} title="Edit"><Pencil size={17}/></button><button className="icon-btn danger" onClick={()=>deleteProduct(p)} title="Archive"><Trash2 size={17}/></button></div></div>)}</div></>}
 {tab==="settings"&&<form className="settings-form" onSubmit={saveSettings}><span className="eyebrow">CUSTOMER CONTACT</span><h2>Where customers find you.</h2><p>These details are used in the storefront and WhatsApp ordering flow.</p><label>WhatsApp number (international format)<input value={settings.whatsapp_number||""} onChange={e=>setSettings({...settings,whatsapp_number:e.target.value})} placeholder="2348012345678" required/><small>Use country code without +, spaces or punctuation. Example: 2348012345678.</small></label><label>Business email<input type="email" value={settings.business_email||""} onChange={e=>setSettings({...settings,business_email:e.target.value})}/></label><button className="btn">Save settings <ArrowRight size={16}/></button></form>}
 </main></div>;
}
function OrderTable({orders,onStatus}){
 if(!orders.length)return <div className="empty compact"><ClipboardList/><h3>No orders yet</h3><p>New customer orders will appear here.</p></div>;
 return <div className="table-wrap"><table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DELIVERY</th><th>TOTAL</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td><strong className="mono">{o.order_reference}</strong><small>{new Date(o.created_at).toLocaleDateString("en-NG")}</small></td><td><strong>{o.customer_name}</strong><small>{o.customer_email}</small><small>{o.customer_phone}</small></td><td><strong>{o.delivery_date}</strong><small>{o.delivery_time} · {o.delivery_method}</small><small>{o.delivery_address}</small></td><td>{money(o.total)}</td><td><span className={`status ${o.status}`}>{o.status}</span></td><td><div className="row-actions">{o.status==="pending"&&<><button className="mini-confirm" onClick={()=>onStatus(o,"confirmed")}><CheckCircle2 size={14}/> Confirm</button><button className="mini-cancel" onClick={()=>onStatus(o,"cancelled")}><XCircle size={14}/> Cancel</button></>}{o.status==="confirmed"&&<button className="mini-confirm" onClick={()=>onStatus(o,"completed")}>Complete</button>}</div></td></tr>)}</tbody></table></div>
}
export default App;
