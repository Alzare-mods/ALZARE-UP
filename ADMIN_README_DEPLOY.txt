ADMIN DEPLOY & USAGE NOTES
=========================
This project includes a simple client-side admin (admin.html) that works with localStorage (Option 1).
Files included for server-backed saving:
 - server.js (Node + Express)  -> Option 3
 - save_products.php (PHP)     -> Option 4

Option 2 - GitHub:
 - Create a new repo and push the project folder.
 - For frontend-only (no server writing), enable GitHub Pages to host static files.
 - To deploy with real saving, host on a server (VPS, Render, Heroku alternative) and use server.js or use a PHP hosting (save_products.php).
 - Alternatively, use Firebase to host and store data (recommended for no-backend).

How to use admin locally (Option 1):
 - Open admin.html in browser (double click). It will load products.json into localStorage.
 - Edit, add, delete products. Press 'Export' to download updated products.json.
 - Replace the server's products.json with the exported file to make changes live on the hosted site.

How to enable real saving (server):
 - Node: install dependencies (npm init; npm i express) and run `node server.js`. The API will accept POST /api/products with array body.
 - PHP: upload files to cPanel/host; send POST raw JSON to save_products.php.

Security:
 - The example endpoints have no authentication. Add auth before using in production.
