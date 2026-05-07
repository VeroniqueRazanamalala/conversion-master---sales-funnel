# Security Specification - StockFlow Manager

## 1. Data Invariants
- A product must have a name, non-negative unitPrice, costPrice, and stockQuantity.
- A sale must reference a valid product ID and have a positive quantity.
- A sale's totalAmount must match the sum of its items.
- Purchases must increment stockQuantity.
- Sales must decrement stockQuantity.
- Timestamps (`updatedAt`, `date`) must be strictly validated.

## 2. The Dirty Dozen Payloads

### Payload 1: Overwrite Product Owner (Identity Spoofing)
Attempts to set a field that doesn't exist to gain control.
```json
// Collection: products
{ "name": "Hack", "unitPrice": 10, "costPrice": 5, "stockQuantity": 100, "attackerField": "admin" }
```

### Payload 2: Negative Stock (Resource Poisoning)
```json
// Collection: products
{ "name": "Item", "unitPrice": 10, "costPrice": 5, "stockQuantity": -100 }
```

### Payload 3: Zero Price Sale (State Shortcutting)
```json
// Collection: sales
{ "items": [{ "productId": "p1", "quantity": 10, "price": 0 }], "totalAmount": 0, "date": "2024-01-01T00:00:00Z" }
```

### Payload 4: Future Timestamp (Temporal Integrity)
```json
// Collection: expenses
{ "category": "Food", "amount": 50, "date": "2099-01-01T00:00:00Z" }
```

### Payload 5: Massive String ID (Denial of Wallet)
```json
// Collection: products/very-long-id-string-that-is-way-too-large-and-exhausts-resources...
{ "name": "Item" }
```

### Payload 6: Partial Update Bypass
Attempting to update `costPrice` when only `stockQuantity` should be allowed for a specific user role (if applicable).
```json
// Collection: products
{ "costPrice": 0.01 }
```

### Payload 7: Orphaned Sale
Creating a sale for a product that doesn't exist.
```json
// Collection: sales
{ "items": [{ "productId": "non-existent", "quantity": 1, "price": 10 }], "totalAmount": 10 }
```

### Payload 8: Anonymous Write
Attempting to write without authentication.

### Payload 9: Shadow Field Injection
```json
// Collection: purchases
{ "productId": "p1", "quantity": 10, "cost": 100, "date": "...", "isAdmin": true }
```

### Payload 10: Unauthorized List Read
Trying to read all sales without being signed in.

### Payload 11: Price Manipulation
Buying at $1 and selling at $1000 in the UI, but trying to bypass via rules.

### Payload 12: Terminal State Break
(Not applicable here as products/sales don't have terminal states like 'archived' that lock in the prompt, but we can imagine a 'locked' sale).

## 3. Test Runner (Draft)
A `firestore.rules.test.ts` would verify these are blocked. I will implement the rules to prevent these.
