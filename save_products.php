<?php
// save_products.php - Example PHP endpoint to save products.json
// Usage: POST raw JSON body (Array of products). Ensure permissions allow writing products.json.
$raw = file_get_contents('php://input');
if(!$raw){ http_response_code(400); echo json_encode(['error'=>'No data']); exit; }
$data = json_decode($raw, true);
if(!is_array($data)){ http_response_code(400); echo json_encode(['error'=>'Invalid JSON']); exit; }
file_put_contents('products.json', json_encode($data, JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));
echo json_encode(['ok'=>true]);
?>