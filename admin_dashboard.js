
/* admin_dashboard.js - placeholder behavior */
document.getElementById('uploadBtn').addEventListener('click', async ()=>{
  const files = document.getElementById('multiImg').files;
  if(!files.length) return alert('Selecciona imágenes');
  alert(files.length + ' imágenes seleccionadas. En producción se subirían a Firebase Storage.');
});
