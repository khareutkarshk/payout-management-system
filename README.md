# User Payout Management System

A backend system for managing user payouts, advance payouts, sale reconciliation, wallet transactions, and withdrawals. The project is built as a Low-Level Design (LLD) assignment with a focus on clean architecture, transactional consistency, and business rule enforcement.

---

## Features

- Create sales
- Process 10% advance payouts for eligible pending sales
- Reconcile sales (Approve / Reject)
- Wallet management
- Immutable transaction ledger
- Withdrawal management
- 24-hour withdrawal restriction
- Automatic wallet restoration for failed/cancelled withdrawals
- Prisma transactions for financial consistency

---

## Tech Stack

- Node.js
- TypeScript
- Express.js
- Prisma ORM
- PostgreSQL
- Zod
- pnpm

---

## Project Structure

```
src
├── controllers
├── services
├── routes
├── validators
├── middlewares
├── lib
├── utils
├── constants
└── server.ts

prisma
├── schema.prisma
├── seed.ts
└── migrations
```

---

## Architecture

```
Client
   │
   ▼
Routes
   │
   ▼
Controllers
   │
   ▼
Services
   │
   ▼
Prisma ORM
   │
   ▼
PostgreSQL
```

All financial operations are executed inside Prisma transactions to ensure atomicity and data consistency.

---

## Database Entities

- User
- Brand
- Sale
- Payout
- Transaction
- Withdrawal

## Database Entities

The following Entity Relationship (ER) diagram illustrates the core database schema and relationships used in the system.

```mermaid
erDiagram
    USER ||--o{ SALE : creates
    BRAND ||--o{ SALE : belongs_to
    USER ||--o{ PAYOUT : receives
    SALE ||--o{ PAYOUT : generates
    USER ||--o{ TRANSACTION : owns
    USER ||--o{ WITHDRAWAL : requests

    USER {
        string id PK
        string username
        string email
        decimal withdrawableBalance
        datetime createdAt
        datetime updatedAt
    }

    BRAND {
        string id PK
        string name
        datetime createdAt
        datetime updatedAt
    }

    SALE {
        string id PK
        string userId FK
        string brandId FK
        decimal earning
        SaleStatus status
        boolean advancePaid
        decimal advanceAmount
        datetime createdAt
        datetime updatedAt
    }

    PAYOUT {
        string id PK
        string userId FK
        string saleId FK
        PayoutType type
        PayoutStatus status
        decimal amount
        string failureReason
        datetime createdAt
        datetime updatedAt
    }

    TRANSACTION {
        string id PK
        string userId FK
        TransactionType type
        decimal amount
        decimal balanceAfter
        TransactionReferenceType referenceType
        string referenceId
        string description
        datetime createdAt
    }

    WITHDRAWAL {
        string id PK
        string userId FK
        decimal amount
        WithdrawalStatus status
        datetime createdAt
        datetime updatedAt
    }
```

---

## Business Flow

## Sequence Diagrams

### 1. Advance Payout Flow

```mermaid
sequenceDiagram
    participant Admin
    participant API
    participant Sale
    participant Payout
    participant Wallet
    participant Transaction

    Admin->>API: POST /advance-payouts
    API->>Sale: Fetch eligible pending sales

    loop For each eligible sale
        API->>Payout: Create ADVANCE payout
        API->>Wallet: Credit 10% advance
        API->>Transaction: Record CREDIT transaction
        API->>Sale: Mark advancePaid = true
    end

    API-->>Admin: Advance payout completed
```

---

### 2. Sale Reconciliation Flow

```mermaid
sequenceDiagram
    participant Admin
    participant API
    participant Sale
    participant Payout
    participant Wallet
    participant Transaction

    Admin->>API: PATCH /sales/:id/reconcile
    API->>Sale: Fetch sale

    alt Sale Approved
        API->>Payout: Create FINAL payout
        API->>Wallet: Credit remaining amount
        API->>Transaction: Record CREDIT transaction
        API->>Sale: Update status = APPROVED
    else Sale Rejected
        API->>Payout: Create ADJUSTMENT payout
        API->>Wallet: Debit advance amount
        API->>Transaction: Record DEBIT transaction
        API->>Sale: Update status = REJECTED
    end

    API-->>Admin: Reconciliation completed
```

---

### 3. Withdrawal Flow

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Wallet
    participant Withdrawal
    participant Transaction

    User->>API: POST /withdrawals
    API->>Wallet: Validate balance
    API->>Withdrawal: Create PROCESSING withdrawal
    API->>Wallet: Debit wallet
    API->>Transaction: Record DEBIT transaction
    API-->>User: Withdrawal initiated

    alt Payment Success
        API->>Withdrawal: Update status = SUCCESS
    else Payment Failed / Cancelled
        API->>Wallet: Restore balance
        API->>Transaction: Record CREDIT transaction
        API->>Withdrawal: Update status = FAILED/CANCELLED
    end
```

### Advance Payout

```
Pending Sale
      │
      ▼
Calculate 10% Advance
      │
      ▼
Create Payout
      │
      ▼
Credit User Wallet
      │
      ▼
Mark Sale as Advance Paid
```

---

### Sale Reconciliation

#### Approved

```
Pending Sale
      │
      ▼
Remaining Amount = Earning - Advance
      │
      ▼
Create Final Payout
      │
      ▼
Credit Wallet
      │
      ▼
Sale → APPROVED
```

#### Rejected

```
Pending Sale
      │
      ▼
Recover Advance
      │
      ▼
Debit Wallet
      │
      ▼
Create Adjustment Payout
      │
      ▼
Sale → REJECTED
```

---

### Withdrawal

```
Create Withdrawal
      │
      ▼
Debit Wallet
      │
      ▼
PROCESSING
      │
      ├───────────────┐
      ▼               ▼
 SUCCESS      FAILED / CANCELLED
                  │
                  ▼
          Restore Wallet Balance
```

---

## API Endpoints

### Create Sale

```
POST /api/sales
```

Request

```json
{
  "userId": "<user-id>",
  "brandId": "<brand-id>",
  "earning": 1000,
  "status": "PENDING"
}
```

---

### Process Advance Payouts

```
POST /api/advance-payouts
```

No request body required.

---

### Reconcile Sale

```
PATCH /api/sales/:id/reconcile
```

Approve

```json
{
  "status": "APPROVED"
}
```

Reject

```json
{
  "status": "REJECTED"
}
```

---

### Create Withdrawal

```
POST /api/withdrawals
```

```json
{
  "userId": "<user-id>",
  "amount": 500
}
```

---

### Update Withdrawal Status

```
PATCH /api/withdrawals/:id/status
```

```json
{
  "status": "SUCCESS"
}
```

or

```json
{
  "status": "FAILED"
}
```

or

```json
{
  "status": "CANCELLED"
}
```

---

## Setup

### Clone Repository

```bash
git clone <repository-url>
cd user-payout-management
```

### Install Dependencies

```bash
pnpm install
```

### Configure Environment

Create a `.env` file.

```
DATABASE_URL="postgresql://username:password@localhost:5432/payout_db"
```

### Run Migrations

```bash
pnpm prisma migrate dev
```

### Seed Database

```bash
pnpm prisma db seed
```

### Start Development Server

```bash
pnpm dev
```

---

## Assumptions

- Advance payout is fixed at 10%.
- Only pending sales are eligible for advance payout.
- A sale can receive only one advance payout.
- A sale can only be reconciled once.
- Wallet balance cannot become negative.
- Users can withdraw only once every 24 hours.
- Payment gateway behavior is simulated.
- Failed or cancelled withdrawals restore the deducted wallet balance.

---

## Error Handling

The application returns appropriate HTTP status codes and error messages for scenarios such as:

- User not found
- Sale not found
- Duplicate reconciliation
- Duplicate advance payout
- Insufficient wallet balance
- Withdrawal attempted within 24 hours
- Invalid request payload

---

## Financial Consistency

To maintain data integrity:

- All wallet updates are performed inside Prisma transactions.
- Every wallet movement creates a corresponding Transaction record.
- Every payout generates a Payout record.
- Failed operations are rolled back automatically.

---

## License

This project was developed as part of a Low-Level Design (LLD) assignment for demonstration and evaluation purposes.