# Spécification de Sécurité AllStyle

## Invariants de Données
- Un produit doit avoir un stock >= 0.
- Une commande doit avoir un total > 0.
- Seuls les administrateurs peuvent modifier le stock directement ou ajouter des dépenses.
- Les clients peuvent créer des commandes, mais pas les modifier une fois terminées.

## Payloads de Test (Draft)
1. Création produit par non-admin -> REJETÉ
2. Mise à jour stock négatif -> REJETÉ
3. Lecture dépenses par non-admin -> REJETÉ

## Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper functions
    function isSignedIn() { return request.auth != null; }
    function isAdmin() { return isSignedIn() && exists(/databases/$(database)/documents/admins/$(request.auth.uid)); }
    function incoming() { return request.resource.data; }
    function existing() { return resource.data; }

    // Default deny
    match /{document=**} {
      allow read, write: if false;
    }

    // Admins collection
    match /admins/{adminId} {
      allow read: if isSignedIn();
      allow write: if false; // Managed manually or via cloud console
    }

    // Products
    match /products/{productId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    // Orders
    match /orders/{orderId} {
      allow read: if isAdmin() || (isSignedIn() && resource.data.customerEmail == request.auth.token.email);
      allow create: if true; // Allow guest orders for now as requested by typical flow, or restrict to isSignedIn()
      allow update, delete: if isAdmin();
    }

    // Expenses
    match /expenses/{expenseId} {
      allow read, write: if isAdmin();
    }
  }
}
```
