const $=s=>document.querySelector(s),L=(k,d)=>JSON.parse(localStorage.getItem(k)||"null")||d,S=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
if(!L("rk_books"))S("rk_books",BOOKS);if(!L("rk_users"))S("rk_users",[ADMIN]);if(!L("rk_loans"))S("rk_loans",[]);
const ST={pending:["Menunggu persetujuan","y"],approved:["Disetujui (ambil di perpustakaan)",""],rejected:["Ditolak","x"],borrowed:["Sedang dipinjam",""],returning:["Menunggu konfirmasi pengembalian","y"],done:["Selesai",""],cancelled:["Dibatalkan","x"]};
const ACT=["pending","approved","borrowed","returning"];
const books=()=>L("rk_books",[]),users=()=>L("rk_users",[]),loans=()=>L("rk_loans",[]);
const me=()=>users().find(u=>u.id===L("rk_me",null));
const bk=id=>books().find(b=>b.id==id),fd=t=>t?new Date(t).toLocaleDateString("id-ID"):"-";
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const P=document.body.dataset.p;
function cover(b){const x=BOOKS.find(k=>k.id==b.id)||b;return `<img class="cv" src="images/${x.img}" alt="Sampul ${esc(b.t)}">`}
function head(){const u=me(),pg=P;const a=(h,t,k)=>`<a href="${h}" class="${pg===k?"on":""}">${t}</a>`;
$("#hd").innerHTML=`<header><div class="w"><a class="lg" href="index.html"><img src="images/logo.png" alt="Logo"><span>PERPUSTAKAAN<br>REKAYASA</span></a><nav>${a("index.html","Beranda","index")}${a("katalog.html","Katalog","katalog")}${u?(u.role==="admin"?a("admin.html","Admin","admin"):a("pengguna.html","Akun Saya","pengguna"))+`<a href="#" id="out">Keluar (${esc(u.nama.split(" ")[0])})</a>`:a("login.html","Masuk","login")+a("register.html","Daftar","register")}</nav></div></header>`;
$("#ft").innerHTML=`<footer><div class="w"><b>Perpustakaan Rekayasa</b><br>Jl. Poros Piston Raya, Kota Kendari, Sulawesi Tenggara<br>WhatsApp: 081261272147 · Masa pinjam 7 hari · Ambil &amp; kembalikan langsung di perpustakaan</div></footer><a class="wa" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent("Halo Admin Perpustakaan Rekayasa, saya ingin bertanya.")}">💬 WhatsApp Admin</a>`;
const o=$("#out");if(o)o.onclick=e=>{e.preventDefault();localStorage.removeItem("rk_me");location.href="index.html"}}
function card(b){const ok=b.s>0;return `<div class="card">${cover(b)}<div class="b"><span class="sm">${esc(b.k)}</span><h3>${esc(b.t)}</h3><span class="sm">${esc(b.a)}</span><span class="bd ${ok?"":"x"}">${ok?"Tersedia":"Sedang dipinjam"} · Stok ${b.s}</span><div class="row"><a class="btn o s" href="detail-buku.html?id=${b.id}">Detail</a><button class="btn s" ${ok?"":"disabled"} onclick="pinjam(${b.id})">Ajukan Pinjam</button></div></div></div>`}
function pinjam(id){const u=me();if(!u){alert("Silakan masuk terlebih dahulu.");location.href="login.html";return}
if(u.role==="admin"){alert("Admin tidak dapat meminjam buku.");return}
if(loans().some(l=>l.uid===u.id&&ACT.includes(l.st))){alert("Anda masih memiliki peminjaman/pengajuan aktif. Satu pengguna hanya boleh meminjam satu buku.");return}
const b=bk(id);if(!b||b.s<1){alert("Buku sedang tidak tersedia.");return}
const l=loans();l.push({id:Date.now(),uid:u.id,bid:id,st:"pending",tg:Date.now()});S("rk_loans",l);alert("Pengajuan terkirim. Tunggu persetujuan admin.");location.href="pengguna.html"}
function katalog(){const bs=books(),ks=[...new Set(bs.map(b=>b.k))];$("#kat").innerHTML='<option value="">Semua kategori</option>'+ks.map(k=>`<option>${k}</option>`).join("");
const r=()=>{const q=$("#q").value.toLowerCase(),k=$("#kat").value,f=bs.filter(b=>(!k||b.k===k)&&(b.t+b.a+b.k).toLowerCase().includes(q));$("#list").innerHTML=f.length?f.map(card).join(""):"<p>Buku tidak ditemukan.</p>"};$("#q").oninput=r;$("#kat").onchange=r;r()}
function detail(){const b=bk(new URLSearchParams(location.search).get("id"));if(!b){$("#det").innerHTML="<p>Buku tidak ditemukan.</p>";return}const ok=b.s>0;
$("#det").innerHTML=`<div class="det"><div class="card">${cover(b)}</div><div><h1 style="color:#b91c1c;margin-top:0">${esc(b.t)}</h1><p><b>Kategori:</b> ${esc(b.k)}<br><b>Penulis:</b> ${esc(b.a)}<br><b>Jenis:</b> Buku fisik<br><b>Stok:</b> ${b.s}</p><span class="bd ${ok?"":"x"}">${ok?"Tersedia":"Sedang dipinjam"}</span><p>${esc(b.d)}</p><button class="btn" ${ok?"":"disabled"} onclick="pinjam(${b.id})">Ajukan Peminjaman</button> <a class="btn o" href="katalog.html">Kembali</a></div></div>`}
function auth(){const f=$("#f"),m=$("#m");f.onsubmit=e=>{e.preventDefault();const hp=f.hp.value.trim(),pw=f.pw.value;
if(P==="register"){const n=f.nama.value.trim();if(!n||!/^\d{9,15}$/.test(hp)||pw.length<6){m.className="msg";m.textContent="Isi nama, nomor HP (9-15 angka), dan password minimal 6 karakter.";return}
const us=users();if(us.some(u=>u.hp===hp)){m.className="msg";m.textContent="Nomor HP sudah terdaftar.";return}
const u={id:"u"+Date.now(),nama:n,hp,pw,role:"user"};us.push(u);S("rk_users",us);S("rk_me",u.id);location.href="pengguna.html"}
else{const u=users().find(u=>u.hp===hp&&u.pw===pw&&u.role==="user");if(!u){m.className="msg";m.textContent="Nomor HP atau password salah.";return}S("rk_me",u.id);location.href=u.role==="admin"?"admin.html":"pengguna.html"}}}
const badge=s=>`<span class="bd ${ST[s][1]}">${ST[s][0]}</span>`;
function setL(id,fn){const l=loans();fn(l.find(x=>x.id===id));S("rk_loans",l);render()}
function batal(id){if(confirm("Batalkan pengajuan?"))setL(id,l=>{if(l.st==="pending")l.st="cancelled"})}
function kembali(id){if(confirm("Ajukan pengembalian buku?"))setL(id,l=>{if(l.st==="borrowed")l.st="returning"})}
function pengguna(){const u=me();if(!u||u.role==="admin"){location.href="login.html";return}
const ls=loans().filter(l=>l.uid===u.id).sort((a,b)=>b.tg-a.tg);
const row=l=>{const b=bk(l.bid);return `<tr><td>${esc(b.t)}</td><td>${fd(l.tg)}</td><td>${badge(l.st)}</td><td>${l.st==="borrowed"?"Jatuh tempo "+fd(l.due):"-"}</td><td>${l.st==="pending"?`<button class="btn s" onclick="batal(${l.id})">Batalkan</button>`:l.st==="borrowed"?`<button class="btn g s" onclick="kembali(${l.id})">Ajukan Pengembalian</button>`:l.st==="approved"?"Ambil buku di perpustakaan":""}</td></tr>`};
const th="<tr><th>Buku</th><th>Tanggal</th><th>Status</th><th>Keterangan</th><th>Aksi</th></tr>";
const a=ls.filter(l=>ACT.includes(l.st)),h=ls.filter(l=>!ACT.includes(l.st));
$("#app").innerHTML=`<h2>Informasi Akun</h2><p><b>Nama:</b> ${esc(u.nama)}<br><b>No. HP:</b> ${esc(u.hp)}</p><h2>Peminjaman Aktif &amp; Pengajuan</h2><div class="tw"><table>${th}${a.map(row).join("")||'<tr><td colspan="5">Belum ada pengajuan aktif.</td></tr>'}</table></div><h2>Riwayat Peminjaman</h2><div class="tw"><table>${th}${h.map(row).join("")||'<tr><td colspan="5">Belum ada riwayat.</td></tr>'}</table></div>`}
function admAct(id,a){const l=loans().find(x=>x.id===id),bs=books(),b=bs.find(x=>x.id==l.bid);
if(a==="ok")l.st="approved";if(a==="no")l.st="rejected";
if(a==="give"){if(b.s<1){alert("Stok habis.");return}b.s--;l.st="borrowed";l.due=Date.now()+7*864e5;S("rk_books",bs)}
if(a==="good"||a==="bad"){if(a==="good"){b.s++;S("rk_books",bs)}l.st="done";l.tk=Date.now()}
S("rk_loans",loans().map(x=>x.id===id?l:x));render()}
function stok(id){const v=parseInt($("#s"+id).value);if(isNaN(v)||v<0){alert("Stok tidak valid");return}const bs=books();bs.find(b=>b.id===id).s=v;S("rk_books",bs);render()}
function ubah(id){const bs=books(),b=bs.find(x=>x.id===id);const t=prompt("Judul:",b.t);if(t===null)return;const k=prompt("Kategori:",b.k);if(k===null)return;const a=prompt("Penulis:",b.a);if(a===null)return;const d=prompt("Deskripsi:",b.d);if(d===null)return;
Object.assign(b,{t:t||b.t,k:k||b.k,a:a||b.a,d:d||b.d});S("rk_books",bs);render()}
function admin(){const u=me();if(!u||u.role!=="admin"){location.href="login.html";return}
const us=users().filter(x=>x.role==="user"),ls=loans().sort((a,b)=>b.tg-a.tg),bs=books();
const btn=l=>({pending:`<button class="btn g s" onclick="admAct(${l.id},'ok')">Setujui</button> <button class="btn s" onclick="admAct(${l.id},'no')">Tolak</button>`,approved:`<button class="btn g s" onclick="admAct(${l.id},'give')">Konfirmasi Buku Diserahkan</button>`,returning:`<button class="btn g s" onclick="admAct(${l.id},'good')">Dikembalikan (layak)</button> <button class="btn s" onclick="admAct(${l.id},'bad')">Dikembalikan (tidak layak)</button>`}[l.st]||"");
$("#app").innerHTML=`<div class="sum"><div><b>${bs.length}</b>Judul buku</div><div><b>${bs.reduce((s,b)=>s+b.s,0)}</b>Total stok</div><div><b>${us.length}</b>Pengguna</div><div><b>${ls.filter(l=>l.st==="pending").length}</b>Menunggu persetujuan</div></div>
<h2>Pengajuan Peminjaman</h2><div class="tw"><table><tr><th>Pengguna</th><th>Buku</th><th>Tanggal</th><th>Status</th><th>Aksi</th></tr>${ls.map(l=>{const p=users().find(x=>x.id===l.uid);return `<tr><td>${esc(p?p.nama:"-")}</td><td>${esc(bk(l.bid).t)}</td><td>${fd(l.tg)}</td><td>${badge(l.st)}${l.due&&l.st==="borrowed"?"<br><span class='sm'>Tempo "+fd(l.due)+"</span>":""}</td><td>${btn(l)}</td></tr>`}).join("")||'<tr><td colspan="5">Belum ada pengajuan.</td></tr>'}</table></div>
<h2>Data Buku &amp; Stok</h2><div class="tw"><table><tr><th>Judul</th><th>Kategori</th><th>Penulis</th><th>Stok</th><th>Aksi</th></tr>${bs.map(b=>`<tr><td>${esc(b.t)}</td><td>${esc(b.k)}</td><td>${esc(b.a)}</td><td><input type="number" min="0" id="s${b.id}" value="${b.s}"></td><td><button class="btn g s" onclick="stok(${b.id})">Simpan Stok</button> <button class="btn o s" onclick="ubah(${b.id})">Ubah Data</button></td></tr>`).join("")}</table></div>
<h2>Daftar Pengguna</h2><div class="tw"><table><tr><th>Nama</th><th>No. HP</th></tr>${us.map(x=>`<tr><td>${esc(x.nama)}</td><td>${esc(x.hp)}</td></tr>`).join("")||'<tr><td colspan="2">Belum ada pengguna.</td></tr>'}</table></div>`}
function render(){if(P==="pengguna")pengguna();if(P==="admin")admin()}
head();if(P==="index")$("#fav").innerHTML=books().slice(0,4).map(card).join("");if(P==="katalog")katalog();if(P==="detail")detail();if(P==="login"||P==="register")auth();render();

if(P==="login"){const tu=$("#tu"),ta=$("#ta"),fu=$("#f"),fa=$("#fa"),ma=$("#ma");
const tab=a=>{fu.style.display=a?"none":"block";fa.style.display=a?"block":"none";ta.className="btn "+(a?"":"o");tu.className="btn "+(a?"o":"");ma.className="";ma.textContent=""};
tu.onclick=()=>tab(false);ta.onclick=()=>tab(true);$("#back").onclick=()=>tab(false);tab(location.hash==="#admin");
fa.onsubmit=e=>{e.preventDefault();if(fa.un.value.trim()!==ADMIN.un||fa.pw.value!==ADMIN.pw){ma.className="msg";ma.textContent="Username atau password admin salah.";return}
const us=users();if(!us.some(x=>x.id==="admin")){us.push(ADMIN);S("rk_users",us)}S("rk_me","admin");location.href="admin.html"}}
