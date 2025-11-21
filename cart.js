// cart.js - simple cart implemented with localStorage 'alzare_cart'
(function(){
  const CART_KEY = 'alzare_cart';
  function loadCart(){ try{ return JSON.parse(localStorage.getItem(CART_KEY)) || []; }catch(e){ return []; } }
  function saveCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); renderCart(); updateHeaderCount(); }
  window.addToCart = function(productId, variantSku, qty=1){
    const products = window.PRODUCTS || [];
    const p = products.find(x=>x.id==productId);
    if(!p){ alert('Producto no encontrado'); return; }
    const v = (p.variants||[]).find(x=>x.sku==variantSku) || (p.variants||[])[0] || null;
    const cart = loadCart();
    cart.push({productId: p.id, name: p.name, price: (v && v.price) || p.price || 0, sku: v? v.sku : (variantSku||''), variant: v?{size:v.size,color:v.color}:null, qty: qty, img: (p.images && p.images[0])||''});
    saveCart(cart);
    alert('Agregado al carrito: '+p.name);
  };
  window.removeFromCart = function(index){
    const c = loadCart(); if(index<0||index>=c.length) return; c.splice(index,1); saveCart(c);
  };
  window.clearCart = function(){ if(!confirm('Vaciar carrito?')) return; localStorage.removeItem(CART_KEY); renderCart(); updateHeaderCount(); }

  // Render cart panel
  function renderCart(){
    let panel = document.getElementById('cartPanel');
    if(!panel){
      panel = document.createElement('div'); panel.id='cartPanel';
      panel.style.position='fixed'; panel.style.right='12px'; panel.style.bottom='12px'; panel.style.width='320px'; panel.style.maxHeight='60vh'; panel.style.overflow='auto';
      panel.style.background='#fff'; panel.style.border='1px solid #ddd'; panel.style.padding='12px'; panel.style.borderRadius='8px'; panel.style.boxShadow='0 6px 18px rgba(0,0,0,0.08)'; panel.style.zIndex=9999;
      document.body.appendChild(panel);
    }
    const c = loadCart();
    if(c.length===0){ panel.innerHTML = '<strong>Carrito vacío</strong><br><button onclick="toggleCart()">Cerrar</button>'; return; }
    let html = '<strong>Carrito ('+c.length+')</strong><br><div style=\"margin-top:8px\">';
    let total=0;
    c.forEach((it, idx)=>{
      total += Number(it.price||0) * (it.qty||1);
      html += `<div style="display:flex;gap:8px;margin-bottom:8px"><img src="${it.img}" style="width:48px;height:48px;object-fit:cover;border-radius:6px"><div style="flex:1"><strong>${it.name}</strong><br><small>${it.variant?it.variant.size+' / '+it.variant.color:''} ${it.sku?(' • '+it.sku):''}</small><br><small>RD$ ${it.price} x ${it.qty}</small></div><div><button onclick="removeFromCart(${idx})">Quitar</button></div></div>`;
    });
    html += `<div style="margin-top:8px"><strong>Total: RD$ ${total}</strong><br><button onclick="checkoutCartWhats()">Comprar por WhatsApp</button> <button onclick="clearCart()">Vaciar</button></div></div>`;
    panel.innerHTML = html;
  }

  window.toggleCart = function(){
    const panel = document.getElementById('cartPanel');
    if(panel){ panel.style.display = panel.style.display==='none'?'block':'block'; renderCart(); return; }
    renderCart();
  };

  function updateHeaderCount(){
    const c = loadCart(); const btn = document.getElementById('cartBtn'); if(btn) btn.innerText = 'Carrito ('+c.length+')';
  }

  // Checkout by WhatsApp - compone mensaje con todos items
  window.checkoutCartWhats = function(){
    const phone = '0000000000'; // Replace with your WhatsApp number
    const c = loadCart(); if(c.length===0){ alert('Carrito vacío'); return; }
    let msg = 'Hola, quiero comprar:\\n';
    c.forEach(it=>{ msg += `${it.name} ${it.variant?('Talla:'+it.variant.size):''} ${it.sku?('SKU:'+it.sku+' '):''} - Cant:${it.qty} - RD$ ${it.price}\\n`; });
    msg += 'Total: RD$ ' + c.reduce((s,it)=>s + (Number(it.price)||0)*(it.qty||1),0);
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`,'_blank');
  };

  // MutationObserver to inject "Agregar al carrito" buttons into product cards
  const observerTarget = document.getElementById('catalog') || document.getElementById('product-list') || document.body;
  const mo = new MutationObserver((mutations)=>{
    injectButtons();
  });
  if(observerTarget) mo.observe(observerTarget, {childList:true, subtree:true});

  function injectButtons(){
    const container = document.getElementById('catalog') || document.getElementById('product-list') || document.body;
    const cards = container.querySelectorAll('.card');
    cards.forEach(card=>{
      if(card.querySelector('.add-cart-btn')) return;
      // try to read product name from strong or h3
      const titleEl = card.querySelector('strong') || card.querySelector('h3') || card.querySelector('h2');
      const title = titleEl? titleEl.innerText.trim() : card.innerText.trim().split('\\n')[0];
      const prod = (window.PRODUCTS||[]).find(p => p.name && title && p.name.trim().startsWith(title)) || (window.PRODUCTS||[]).find(p => title && p.name && p.name.includes(title)) || null;
      const btn = document.createElement('button'); btn.className='add-cart-btn'; btn.style.marginLeft='6px'; btn.innerText='Agregar al carrito';
      btn.addEventListener('click', ()=>{
        if(!prod){ alert('No se pudo identificar el producto.'); return; }
        // choose variant: prefer variant matching size selector if exists
        const sel = card.querySelector('.sel-size');
        let sku = null;
        if(sel){
          const size = sel.value;
          const v = (prod.variants||[]).find(x=>String(x.size)==String(size));
          if(v) sku = v.sku;
        }
        // fallback to first variant sku
        if(!sku && prod.variants && prod.variants.length) sku = prod.variants[0].sku;
        addToCart(prod.id, sku, 1);
      });
      // append to card actions or to card element
      const actions = card.querySelector('div') || card;
      actions.appendChild(btn);
    });
    updateHeaderCount();
  }

  // initial
  setTimeout(injectButtons, 600);
  // expose render
  window.renderCart = renderCart;
  window.saveCart = saveCart;
  window.loadCart = loadCart;
  window.updateHeaderCount = updateHeaderCount;
})();    
