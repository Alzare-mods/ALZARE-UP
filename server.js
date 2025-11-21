// server.js - Example Node + Express API to serve and update products.json
// NOTE: This is a simple example for local dev or VPS. Do NOT use in production without security.
const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
app.use(express.json());
const PRODUCTS = path.join(__dirname, 'products.json');

app.get('/api/products', (req,res)=>{
  res.sendFile(PRODUCTS);
});

app.post('/api/products', (req,res)=>{
  const data = req.body;
  if(!Array.isArray(data)) return res.status(400).json({error:'Invalid format'});
  fs.writeFileSync(PRODUCTS, JSON.stringify(data, null, 2));
  res.json({ok:true});
});

const port = process.env.PORT || 3000;
app.use(express.static(path.join(__dirname)));
app.listen(port, ()=> console.log('Server listening on', port));
