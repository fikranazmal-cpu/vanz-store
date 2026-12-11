"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Search, Gamepad2, ShieldCheck, Info, Home, Grid2X2, Heart, MessageCircle, Menu, X, Users, ChevronDown, ChevronLeft, ChevronRight, Send, MapPin, Mail, Instagram, Youtube, CheckCircle2 } from "lucide-react";

type Product = { id:number; name:string; game_category:string; rank:string; level:number; price:number; listing_type?:"Jual"|"Rental"; rental_price_per_day?:number; min_rental_days?:number; description:string; image_url:string; status:string; created_at:string };
const games = ["Free Fire","Mobile Legends","PUBG Mobile"];
const fmt = (n:number) => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number(n));
const waNumber = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP || "";
function waLink() {
  if (!/^62\d{8,13}$/.test(waNumber)) return "";
  return `https://wa.me/${waNumber}?text=${encodeURIComponent("Assalamu'alaikum bang, mau bli akun")}`;
}
export default function Marketplace() {
 const [products,setProducts]=useState<Product[]>([]),[dbReady,setDbReady]=useState(false),[dbError,setDbError]=useState("Memuat data produk dari database..."),[loading,setLoading]=useState(true),[category,setCategory]=useState("Semua Game"),[query,setQuery]=useState(""),[sort,setSort]=useState("newest"),[priceFilter,setPriceFilter]=useState("all"),[listingFilter,setListingFilter]=useState("Semua"),[rentalDays,setRentalDays]=useState(1),[favorites,setFavorites]=useState<number[]>([]),[selected,setSelected]=useState<Product|null>(null),[mobileOpen,setMobileOpen]=useState(false),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
 const [form,setForm]=useState({name:"",game_category:"Free Fire",rank:"",level:"",price:"",listing_type:"Jual",rental_price_per_day:"",min_rental_days:"1",description:"",image_url:"",status:"Tersedia"});
 async function loadProducts() {
  try { const r=await fetch("/api/products",{cache:"no-store"}); const d=await r.json(); if(!r.ok) throw new Error(d.error || "Database belum terhubung."); setProducts(d.products); setDbReady(true); setDbError(""); }
  catch (err) { setDbReady(false); setProducts([]); setDbError(err instanceof Error ? err.message : "Gagal mengambil data dari database."); }
  finally { setLoading(false); }
 }
 useEffect(()=>{ loadProducts(); try{setFavorites(JSON.parse(localStorage.getItem("vanz-favorites")||"[]"));}catch{} },[]);
 useEffect(()=>{ if(!dbReady)return; const t=setTimeout(loadProducts,200); return ()=>clearTimeout(t); },[category,query,sort]);
 const filtered=useMemo(()=>{
  let p=[...products];
  if(category!=="Semua Game")p=p.filter(x=>x.game_category===category);
  if(query.trim())p=p.filter(x=>x.name.toLowerCase().includes(query.toLowerCase()));
  if(listingFilter!=="Semua")p=p.filter(x=>(x.listing_type||"Jual")===listingFilter);
  const comparablePrice=(x:Product)=>((x.listing_type||"Jual")==="Rental"?Number(x.rental_price_per_day||0):Number(x.price||0));
  if(priceFilter==="low")p.sort((a,b)=>comparablePrice(a)-comparablePrice(b));
  if(priceFilter==="high")p.sort((a,b)=>comparablePrice(b)-comparablePrice(a));
  if(sort==="newest")p.sort((a,b)=>new Date(b.created_at||0).getTime()-new Date(a.created_at||0).getTime());
  if(sort==="oldest")p.sort((a,b)=>new Date(a.created_at||0).getTime()-new Date(b.created_at||0).getTime());
  return p;
 },[products,category,query,sort,priceFilter,listingFilter]);
 function onPickImage(e:React.ChangeEvent<HTMLInputElement>){
  const file=e.target.files?.[0]; if(!file)return;
  if(!file.type.startsWith("image/")){setNotice("File harus berupa gambar.");return;}
  const img=new Image(); const url=URL.createObjectURL(file);
  img.onload=()=>{
   const max=640, sc=Math.min(1,max/Math.max(img.width,img.height));
   const c=document.createElement("canvas"); c.width=Math.round(img.width*sc); c.height=Math.round(img.height*sc);
   c.getContext("2d")!.drawImage(img,0,0,c.width,c.height);
   URL.revokeObjectURL(url);
   let q=0.8, data=c.toDataURL("image/jpeg",q);
   while(data.length>400000&&q>0.3){q-=0.1;data=c.toDataURL("image/jpeg",q);}
   if(data.length>400000){setNotice("Foto terlalu besar, pilih foto lain.");return;}
   setField("image_url",data); setNotice("");
  };
  img.onerror=()=>{URL.revokeObjectURL(url);setNotice("Foto tidak bisa dibaca. Coba file JPG/PNG lain.");};
  img.src=url;
 }
 const setField=(k:string,v:string)=>setForm(f=>({...f,[k]:v}));
 async function addProduct(e:React.FormEvent) {
  e.preventDefault(); setBusy(true); setNotice("");
  try {
   const r=await fetch("/api/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,level:Number(form.level),price:Number(form.price),rental_price_per_day:Number(form.rental_price_per_day||0),min_rental_days:Number(form.min_rental_days||1)})});
   const d=await r.json(); if(!r.ok)throw new Error(d.error||"Gagal menyimpan.");
   setForm({name:"",game_category:"Free Fire",rank:"",level:"",price:"",listing_type:"Jual",rental_price_per_day:"",min_rental_days:"1",description:"",image_url:"",status:"Tersedia"});
   setNotice("Akun berhasil ditambahkan."); await loadProducts();
  } catch(err:any) { setNotice(err.message==="Failed to fetch"?"Database belum terhubung. Atur DATABASE_URL terlebih dahulu.":err.message); }
  finally{setBusy(false);}
 }
 function toggleFavorite(id:number){const next=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];setFavorites(next);localStorage.setItem("vanz-favorites",JSON.stringify(next));}
 function buy(){if(!selected)return;const link=waLink();if(!link){setNotice("Nomor WhatsApp admin belum diatur. Isi NEXT_PUBLIC_ADMIN_WHATSAPP di environment.");return;}const isRental=(selected.listing_type||"Jual")==="Rental";const message=isRental?`Assalamu'alaikum bang, mau rental akun\nNama akun: ${selected.name}\nGame: ${selected.game_category}\nDurasi: ${rentalDays} hari\nTotal rental: ${fmt(Number(selected.rental_price_per_day||0)*rentalDays)}`:`Assalamu'alaikum bang, mau bli akun\nNama akun: ${selected.name}\nGame: ${selected.game_category}\nHarga: ${fmt(selected.price)}`;window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`,"_blank","noopener,noreferrer");}
 const jump=(id:string)=>{document.getElementById(id)?.scrollIntoView({behavior:"smooth"});setMobileOpen(false);};
 return <main>
  <header className="navbar"><a className="brand" href="#"><img src="/images/vanz-logo.png" alt="VANZ"/><b>VANZ</b></a>
   <button className="mobile-toggle" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Menu">{mobileOpen?<X/>:<Menu/>}</button>
   <nav className={mobileOpen?"navlinks open":"navlinks"}>
    <button className="nav-active" onClick={()=>jump("top")}><Home size={15}/> Beranda</button><button onClick={()=>jump("marketplace")}><Grid2X2 size={15}/> Marketplace</button>
    <button onClick={()=>jump("kategori")}><Gamepad2 size={16}/> Kategori Game <ChevronDown size={13}/></button><button onClick={()=>jump("cara")}><ShieldCheck size={16}/> Cara Transaksi</button><button onClick={()=>jump("tentang")}><Info size={16}/> Tentang Kami</button>
   </nav><button className="search-icon" onClick={()=>jump("search")} aria-label="Cari"><Search/></button><button className="gold-btn nav-cta" onClick={()=>jump("marketplace")}>Jelajahi Akun <ArrowRight size={16}/></button>
  </header>
  <section id="top" className="hero"><div className="hero-copy"><h1>YOUR GAME,<br/>YOUR <em>LEGEND.</em></h1><p>Temukan akun Free Fire, Mobile Legends, dan PUBG Mobile pilihanmu di VANZ. Main lebih seru, dengan akun terbaik!</p><div className="hero-actions"><button className="gold-btn" onClick={()=>jump("marketplace")}><Search size={15}/> Jelajahi Marketplace <ArrowRight size={15}/></button><button className="outline-btn" onClick={()=>jump("kategori")}><Grid2X2 size={15}/> Lihat Kategori</button></div></div><div className="hero-art" aria-label="Ilustrasi game"><img src="/images/hero.jpg" alt="Artwork gaming VANZ"/></div></section>
  <div className="main-layout">
   <div className="main-column">
    <section id="kategori" className="section"><div className="section-head"><div><h2>Kategori Game</h2><p>Pilih game favoritmu dan temukan akun terbaik!</p></div><button className="text-link" onClick={()=>{setCategory("Semua Game");jump("marketplace")}}>Lihat Semua <ArrowRight size={15}/></button></div>
     <div className="category-grid">{games.map((g,i)=><button key={g} className={`category-card cat-${i}`} onClick={()=>{setCategory(g);jump("marketplace")}}><img src={`/images/${["ff","ml","pubg"][i]}-category.jpg`} alt={g}/><span className="category-shade"/><span className="cat-label"><b>{g==="Free Fire"?"FREE FIRE":g==="Mobile Legends"?"MOBILE LEGENDS":"PUBG MOBILE"}</b><small>{["Battle in Style","Play Together, Win Together","Be the Last One"][i]}</small><strong><Users size={13}/> {dbReady ? `${products.filter(p=>p.game_category===g&&p.status==="Tersedia").length} Akun` : "Database belum terhubung"}</strong></span><span className="cat-arrow"><ArrowRight size={18}/></span></button>)}</div>
    </section>
    <section id="marketplace" className="section products-section"><div className="section-head product-head"><div><h2>Produk Unggulan</h2><p>Akun game pilihan dengan kualitas terbaik!</p></div><div id="search" className="filters"><label className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari nama akun..."/></label><select value={category} onChange={e=>setCategory(e.target.value)}><option>Semua Game</option>{games.map(g=><option key={g}>{g}</option>)}</select><select value={priceFilter} onChange={e=>setPriceFilter(e.target.value)}><option value="all">Harga</option><option value="low">Termurah</option><option value="high">Termahal</option></select><select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Terbaru</option><option value="oldest">Terlama</option></select></div></div>
     {!dbReady&&<div className="demo-note">{dbError} Tabel dibuat otomatis; cukup pastikan DATABASE_URL benar.</div>}
     <div className="listing-tabs" role="group" aria-label="Jenis listing">{["Semua","Jual","Rental"].map(v=><button key={v} className={listingFilter===v?"selected":""} onClick={()=>setListingFilter(v)}>{v==="Semua"?"Semua Akun":v+" Akun"}</button>)}</div><div className="product-grid">{loading?<div className="empty">Memuat produk...</div>:filtered.length?filtered.map(p=><article className="product-card" key={p.id}><div className="product-image"><img src={p.image_url} alt={p.name}/><span className="game-pill">{p.game_category==="Free Fire"?"🔥 FF":p.game_category==="Mobile Legends"?"⚔ ML":"🎮 PUBG"}</span><span className="listing-badge">{(p.listing_type||"Jual")==="Rental"?"RENTAL":"JUAL"}</span><span className={`status ${p.status==="Tersedia"?"available":"sold"}`}>{p.status}</span><button className={`heart ${favorites.includes(p.id)?"hearted":""}`} onClick={()=>toggleFavorite(p.id)} aria-label="Favorit"><Heart size={17} fill={favorites.includes(p.id)?"currentColor":"none"}/></button></div><div className="product-info"><h3>{p.name}</h3><p>Rank: {p.rank} <i/> Lv. {p.level}</p><div className="product-bottom"><b>{(p.listing_type||"Jual")==="Rental"?`${fmt(Number(p.rental_price_per_day||0))}/hari`:fmt(p.price)}</b><button className="gold-btn small-btn" onClick={()=>{setSelected(p);setRentalDays(Number(p.min_rental_days||1));}}>Lihat Detail <ArrowRight size={13}/></button></div></div></article>):<div className="empty">Belum ada produk di database atau tidak ada akun yang cocok dengan pencarian.</div>}</div>
    </section>
   </div>
   <aside className="add-panel"><div className="add-title"><span><Send size={17}/></span><h2>Tambah Akun</h2></div><p>Ingin menjual atau menyewakan akun game? Tambahkan listing-mu di sini!</p><form onSubmit={addProduct}><label>Jenis Listing<select value={form.listing_type} onChange={e=>setField("listing_type",e.target.value)}><option value="Jual">Jual Akun</option><option value="Rental">Rental Akun</option></select></label><label>Nama Akun<input required value={form.name} onChange={e=>setField("name",e.target.value)} placeholder="Masukkan nama akun..."/></label><label>Kategori Game<select value={form.game_category} onChange={e=>setField("game_category",e.target.value)}>{games.map(g=><option key={g}>{g}</option>)}</select></label><label>Rank<input required value={form.rank} onChange={e=>setField("rank",e.target.value)} placeholder="Masukkan rank..."/></label><div className="form-row"><label>Level<input type="number" min="1" required value={form.level} onChange={e=>setField("level",e.target.value)} placeholder="Level"/></label><label>{form.listing_type==="Rental"?"Harga Jual (opsional)":"Harga (Rp)"}<input type="number" min="0" value={form.price} onChange={e=>setField("price",e.target.value)} placeholder="Harga jual..."/></label></div>{form.listing_type==="Rental"&&<div className="form-row"><label>Tarif Rental / Hari (Rp)<input type="number" min="1" required value={form.rental_price_per_day} onChange={e=>setField("rental_price_per_day",e.target.value)} placeholder="Contoh: 15000"/></label><label>Minimal Rental (hari)<input type="number" min="1" required value={form.min_rental_days} onChange={e=>setField("min_rental_days",e.target.value)} /></label></div>}<label>Deskripsi<textarea required value={form.description} onChange={e=>setField("description",e.target.value)} placeholder="Deskripsi akun secara detail..."/></label><label>Foto Akun (opsional)<input type="file" accept="image/*" onChange={onPickImage}/></label>{form.image_url&&<div className="upload-preview"><img src={form.image_url} alt="Pratinjau foto" style={{width:"100%",maxHeight:160,objectFit:"cover",borderRadius:12}}/><button type="button" onClick={()=>setField("image_url","")}>Hapus foto</button></div>}<button className="gold-btn submit-btn" disabled={busy}>{busy?"Menyimpan...":<><Send size={15}/> Simpan Akun</>}</button>{notice&&<p className="notice" role="status">{notice}</p>}</form></aside>
  </div>
  <section id="cara" className="lower-sections"><div className="steps-box"><div className="section-head"><div><h2>Cara Transaksi</h2><p>Mudah, Aman, dan Cepat!</p></div></div><div className="steps">{["Pilih Akun yang Diinginkan","Periksa Detail Akun","Hubungi Penjual","Lakukan Kesepakatan"].map((s,i)=><div className="step" key={s}><span>{[<Search/>,<ShieldCheck/>,<MessageCircle/>,<CheckCircle2/>][i]}</span><b>{i+1}. {s}</b></div>)}</div></div>
   <div className="testimonial"><div className="section-head"><div><h2>Testimoni</h2><p>Apa kata mereka?</p></div></div><div className="quote"><div className="avatar">V</div><div><b>Pengalaman Pembeli</b><div className="stars">★★★★★</div><p>Testimoni pelanggan akan ditampilkan setelah tersedia.</p></div></div></div>
   <div id="tentang" className="about"><div><h2>Tentang VANZ</h2><h3>MORE THAN JUST<br/>A GAMING MARKETPLACE</h3><p>VANZ merupakan platform katalog jual beli akun game digital yang berfokus pada Free Fire, Mobile Legends, dan PUBG Mobile.</p></div><img src="/images/vanz-logo.png" alt="Logo VANZ"/></div>
  </section>
  <footer className="footer"><div className="footer-brand"><img src="/images/vanz-logo.png" alt="VANZ"/><b>VANZ</b><small>YOUR GAME, YOUR LEGEND.</small></div><div><b>Navigasi</b><a onClick={()=>jump("top")}>Beranda</a><a onClick={()=>jump("marketplace")}>Marketplace</a><a onClick={()=>jump("tentang")}>Tentang Kami</a><a onClick={()=>jump("cara")}>Cara Transaksi</a></div><div><b>Kategori Game</b>{games.map(g=><a key={g} onClick={()=>{setCategory(g);jump("marketplace")}}>{g}</a>)}</div><div><b>Kontak Kami</b><span><Mail size={14}/> Kontak admin melalui tombol Beli Akun</span><span><MapPin size={14}/> Indonesia</span></div><div><b>Ikuti Kami</b><span className="socials"><Instagram/><Youtube/></span></div><div className="credit">Dibuat oleh: Fikran Azmal<br/>NIM: 241011700677<br/>Mata Kuliah: Cloud Computing</div><div className="copyright">© 2026 VANZ. All rights reserved.</div></footer>
  {selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><div className="detail-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setSelected(null)}><X/></button><img src={selected.image_url} alt={selected.name}/><div className="modal-content"><span className="eyebrow">{selected.game_category}</span><h2>{selected.name}</h2><p>Rank: {selected.rank} · Level {selected.level}</p><p>{selected.description}</p><strong>{(selected.listing_type||"Jual")==="Rental"?`${fmt(Number(selected.rental_price_per_day||0))} / hari`:fmt(selected.price)}</strong>{(selected.listing_type||"Jual")==="Rental"&&<label className="rental-duration">Durasi rental (hari)<input type="number" min={selected.min_rental_days||1} value={rentalDays} onChange={e=>setRentalDays(Math.max(Number(selected.min_rental_days||1),Number(e.target.value)||1))}/><small>Minimal {selected.min_rental_days||1} hari · Total: {fmt(Number(selected.rental_price_per_day||0)*rentalDays)}</small></label>}<button className="gold-btn buy-btn" disabled={selected.status!=="Tersedia"} onClick={buy}><MessageCircle size={17}/> {selected.status!=="Tersedia"?"Tidak Tersedia":(selected.listing_type||"Jual")==="Rental"?"Rental via WhatsApp":"Beli Akun via WhatsApp"}</button><small>{(selected.listing_type||"Jual")==="Rental"?"Admin akan membantu konfirmasi durasi dan ketersediaan rental.":"Pesan WhatsApp: Assalamu'alaikum bang, mau bli akun"}</small></div></div></div>}
 </main>;
}
