
/* Enhanced rendering for sizes/colors, gallery, cart and WhatsApp */
(function(){
  async function loadProducts(){
    let products = [];
    try{
      products = JSON.parse(localStorage.getItem('alzare_products_data')) || await fetch('products.json').then(r=>r.json());
    }catch(e){ console.warn('Error loading products', e); products = []; }
    window.PRODUCTS = products;
    renderCatalogEnhanced(products);
  }

  window.renderCatalogEnhanced = function(products){
    const container = document.getElementById('catalog') || document.getElementById('product-list') || document.getElementById('product-list') || document.body;
    if(!container) return;
    let html = '';
    products.forEach(p=>{
      const img = (p.images && p.images.length)?p.images[0]:(p.image||'products/placeholder.jpg');
      const sizes = p.sizes || ['S','M','L','XL','XXL'];
      const colors = p.colors || ['Negro','Blanco','Dorado','Rojo','Azul','Verde'];
      html += `<div class="card">
        <img src="${img}" alt="${p.name}">
        <h4>${p.name}</h4>
        <div class="price">RD$ ${p.price}</div>
        <div class="variant-row">
          <label>Talla: <select class="sel-size" data-id="${p.id}">${sizes.map(s=>`<option>${s}</option>`).join('')}</select></label>
          <label>Color: <select class="sel-color" data-id="${p.id}">${colors.map(c=>`<option>${c}</option>`).join('')}</select></label>
        </div>
        <div class="actions">
          <button class="btn-small" onclick="addToCartVariant(${p.id})">Añadir</button>
          <button class="btn-small" onclick="buyWhatsVariant(${p.id})">Comprar</button>
        </div>
      </div>`;
    });
    if(document.getElementById('catalog')) document.getElementById('catalog').innerHTML = html;
    else if(document.getElementById('product-list')) document.getElementById('product-list').innerHTML = html;
    else container.innerHTML += html;
  };

  window.addToCartVariant = function(productId){
    const p = window.PRODUCTS.find(x=>x.id===productId);
    const selSize = document.querySelector(`.sel-size[data-id="${productId}"]`);
    const selColor = document.querySelector(`.sel-color[data-id="${productId}"]`);
    const size = selSize?selSize.value:(p.sizes?p.sizes[0]:'U');
    const color = selColor?selColor.value:(p.colors?p.colors[0]:'');
    let cart = JSON.parse(localStorage.getItem('alzare_cart')||'[]');
    cart.push({id:productId,name:p.name,size,color,price:p.price,qty:1});
    localStorage.setItem('alzare_cart', JSON.stringify(cart));
    alert('Añadido al carrito: '+p.name+' Talla:'+size+' Color:'+color);
  };

  window.buyWhatsVariant = function(productId){
    const p = window.PRODUCTS.find(x=>x.id===productId);
    const selSize = document.querySelector(`.sel-size[data-id="${productId}"]`);
    const selColor = document.querySelector(`.sel-color[data-id="${productId}"]`);
    const size = selSize?selSize.value:(p.sizes?p.sizes[0]:'U');
    const color = selColor?selColor.value:(p.colors?p.colors[0]:'');
    const phone = "0000000000"; // REPLACE with your WhatsApp number
    const msg = `Hola, quiero comprar: ${p.name} - Talla:${size} - Color:${color} - Cant:1 - Precio: RD$ ${p.price}`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`,'_blank');
  };

  // init
  loadProducts();
})();
