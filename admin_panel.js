
function requireAdminAuth(){
  if(localStorage.getItem('alzare_admin_auth')!=='1'){ alert('Acceso no autorizado.'); location.href='admin_login.html'; throw 'noauth'; }
}

if(location.pathname.endsWith('admin.html')){
  if(localStorage.getItem('alzare_admin_auth')!=='1'){
    location.href='admin_login.html';
  }
}

// admin_panel.js - simple admin supporting:
// - localStorage editing (Option 1)
// - Export / Import of products.json for GitHub/manual deployment (Option 2)
// Also includes examples for Node/PHP to enable real saving on a server (see server.js / save_products.php)

let products = [];

function loadProducts(){
  const saved = localStorage.getItem('alzare_products_data');
  if(saved){
    try{ products = JSON.parse(saved); renderProductsList(); return; }catch(e){}
  }
  fetch('products.json').then(r=>{
    if(!r.ok) throw new Error('products.json not found');
    return r.json();
  }).then(j=>{
    products = j;
    localStorage.setItem('alzare_products_data', JSON.stringify(products));
    renderProductsList();
  }).catch(err=>{
    console.warn('No products.json or fetch failed:', err);
    products = [];
    renderProductsList();
  });
}

function renderProductsList(){
  const list = document.getElementById('productsList'); list.innerHTML = '';
  products.forEach(p=>{
    const div = document.createElement('div'); div.className='card';
    div.innerHTML = `
      <img src="${(p.images && p.images[0]) || 'icon-192.png'}" alt="">
      <div style="flex:1">
        <strong>${p.name}</strong><br>
        <small>${p.category} • $${p.price}</small><br>
        <small>${p.description || ''}</small>
        <div style="margin-top:8px">
          <button onclick="editProduct(${p.id})">Editar</button>
          <button onclick="deleteProduct(${p.id})">Eliminar</button>
        </div>
      </div>
    `;
    list.appendChild(div);
  });
}

function getNextId(){
  let max = 100;
  products.forEach(p=>{ if(p.id && p.id>max) max = p.id; });
  return max + 1;
}

function saveFormToProducts(){ requireAdminAuth();
  const id = document.getElementById('prodId').value;
  const name = document.getElementById('name').value.trim();
  const category = document.getElementById('category').value.trim() || 'Unisex';
  const price = Number(document.getElementById('price').value) || 0;
  const description = document.getElementById('description').value.trim();
  const images = document.getElementById('images').value.split(',').map(s=>s.trim()).filter(Boolean);
  let variants = [];
  try{ variants = JSON.parse(document.getElementById('variants').value); }catch(e){ alert('Variants JSON inválido'); return; }
  if(!name){ alert('Nombre requerido'); return; }

  if(id){
    const idx = products.findIndex(p=>p.id==Number(id));
    if(idx>=0){
      products[idx] = {...products[idx], name, category, price, description, images, variants};
    } else {
      products.push({id:Number(id), name, category, price, description, images, variants});
    }
  } else {
    const nid = getNextId();
    products.push({id:nid, name, category, price, description, images, variants});
  }
  localStorage.setItem('alzare_products_data', JSON.stringify(products));
  renderProductsList();
  clearForm();
}

function editProduct(id){
  const p = products.find(x=>x.id==id); if(!p) return;
  document.getElementById('prodId').value = p.id;
  document.getElementById('name').value = p.name;
  document.getElementById('category').value = p.category;
  document.getElementById('price').value = p.price;
  document.getElementById('description').value = p.description || '';
  document.getElementById('images').value = (p.images||[]).join(', ');
  document.getElementById('variants').value = JSON.stringify(p.variants||[], null, 2);
}

function deleteProduct(id){ requireAdminAuth();
  if(!confirm('Eliminar producto?')) return;
  products = products.filter(p=>p.id!=id);
  localStorage.setItem('alzare_products_data', JSON.stringify(products));
  renderProductsList();
}

function clearForm(){
  document.getElementById('prodId').value=''; document.getElementById('name').value='';
  document.getElementById('category').value=''; document.getElementById('price').value='';
  document.getElementById('description').value=''; document.getElementById('images').value='';
  document.getElementById('variants').value='[{"sku":"SKU-EX","size":"M","color":"Negro","price":100,"stock":5}]';
}

function exportJSON(){ requireAdminAuth();
  const blob = new Blob([JSON.stringify(products, null, 2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'products.json';
  a.click();
  URL.revokeObjectURL(a.href);
}

function importJSONFile(file){ requireAdminAuth();
  const reader = new FileReader();
  reader.onload = ()=> {
    try{
      const j = JSON.parse(reader.result);
      if(!Array.isArray(j)) throw new Error('Formato inválido');
      products = j;
      localStorage.setItem('alzare_products_data', JSON.stringify(products));
      renderProductsList();
      alert('products.json importado en localStorage. Para usarlo en tu sitio, sustituye el archivo products.json en el servidor con el archivo exportado.');
    }catch(e){ alert('Error al importar JSON: '+e.message); }
  };
  reader.readAsText(file);
}

document.getElementById('saveBtn').addEventListener('click', saveFormToProducts);
document.getElementById('clearBtn').addEventListener('click', clearForm);
document.getElementById('exportJSON').addEventListener('click', exportJSON);
document.getElementById('restoreSample').addEventListener('click', ()=>{ requireAdminAuth();
  if(!confirm('Restaurar ejemplo? Esto reemplazará productos en localStorage.')) return;
  // keep a small sample
  products = [
    {id:101, name:'Playera Premium', price:350, category:'Hombre', images:['https://via.placeholder.com/800x800?text=Playera+1'], variants:[{sku:'P101-BLK-S', size:'S', color:'Negro', price:350, stock:5}], description:'Sample'}
  ];
  localStorage.setItem('alzare_products_data', JSON.stringify(products));
  renderProductsList();
});
document.getElementById('importJSON').addEventListener('click', ()=> document.getElementById('fileInput').click());
document.getElementById('fileInput').addEventListener('change', (e)=> importJSONFile(e.target.files[0]));

loadProducts();

function adminLogout(){ localStorage.removeItem('alzare_admin_auth'); location.href='admin_login.html'; }
