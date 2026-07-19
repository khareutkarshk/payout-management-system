# API Documentation

## Base URL

```http
http://localhost:3000/api
```

---

# 1. Create Sale

Creates a new sale for a user.

### Endpoint

```http
POST /sales
```

### Request Body

```json
{
  "userId": "cmrrhvxap0000k7smgwsojdp3",
  "brandId": "cmrrhvxcc0001k7smru75ol72",
  "earning": 1000,
  "status": "PENDING"
}
```

### Success Response (201 Created)

```json
{
  "success": true,
  "message": "Sale created successfully",
  "data": {
    "id": "sale_id",
    "userId": "cmrrhvxap0000k7smgwsojdp3",
    "brandId": "cmrrhvxcc0001k7smru75ol72",
    "earning": "1000",
    "status": "PENDING",
    "advancePaid": false,
    "advanceAmount": "0"
  }
}
```

### Possible Errors

| Status | Description |
|--------|-------------|
| 400 | Validation error |
| 404 | User or Brand not found |

---

# 2. Process Advance Payouts

Processes all eligible pending sales and credits users with a 10% advance payout.

### Endpoint

```http
POST /advance-payouts
```

### Request Body

No request body required.

### Success Response

```json
{
  "success": true,
  "message": "Advance payout completed",
  "data": {
    "processed": 2,
    "payouts": [
      {
        "id": "payout_id",
        "userId": "user_id",
        "saleId": "sale_id",
        "type": "ADVANCE",
        "status": "SUCCESS",
        "amount": "100"
      }
    ]
  }
}
```

### Possible Errors

| Status | Description |
|--------|-------------|
| 500 | Internal server error |

---

# 3. Reconcile Sale

Approves or rejects a sale.

### Endpoint

```http
PATCH /sales/:saleId/reconcile
```

### Request Body

#### Approve Sale

```json
{
  "status": "APPROVED"
}
```

#### Reject Sale

```json
{
  "status": "REJECTED"
}
```

### Success Response

```json
{
  "success": true,
  "message": "Sale reconciled successfully",
  "data": {
    "id": "payout_id",
    "type": "FINAL",
    "status": "SUCCESS",
    "amount": "900"
  }
}
```

### Possible Errors

| Status | Description |
|--------|-------------|
| 400 | Sale already reconciled |
| 404 | Sale not found |

---

# 4. Create Withdrawal

Creates a withdrawal request.

### Endpoint

```http
POST /withdrawals
```

### Request Body

```json
{
  "userId": "cmrrhvxap0000k7smgwsojdp3",
  "amount": 300
}
```

### Success Response

```json
{
  "success": true,
  "message": "Withdrawal initiated",
  "data": {
    "id": "withdrawal_id",
    "userId": "cmrrhvxap0000k7smgwsojdp3",
    "amount": "300",
    "status": "PROCESSING"
  }
}
```

### Possible Errors

| Status | Description |
|--------|-------------|
| 400 | Insufficient wallet balance |
| 400 | Withdrawal allowed only once every 24 hours |
| 404 | User not found |

---

# 5. Update Withdrawal Status

Updates the withdrawal status to simulate payment gateway processing.

### Endpoint

```http
PATCH /withdrawals/:withdrawalId/status
```

### Request Body

#### Success

```json
{
  "status": "SUCCESS"
}
```

#### Failed

```json
{
  "status": "FAILED"
}
```

#### Cancelled

```json
{
  "status": "CANCELLED"
}
```

### Success Response

```json
{
  "success": true,
  "message": "Withdrawal updated successfully",
  "data": {
    "id": "withdrawal_id",
    "status": "SUCCESS"
  }
}
```

### Possible Errors

| Status | Description |
|--------|-------------|
| 400 | Withdrawal already processed |
| 404 | Withdrawal not found |

---

# Business Rules

| Rule | Description |
|------|-------------|
| Advance Payout | Eligible pending sales receive a 10% advance payout. |
| Sale Approval | Remaining payout (`earning - advance`) is credited to the user's wallet. |
| Sale Rejection | Previously paid advance is recovered from the user's wallet. |
| Withdrawal Limit | A user can create only one withdrawal request every 24 hours. |
| Wallet Balance | Withdrawal amount cannot exceed the available wallet balance. |
| Failed/Cancelled Withdrawal | The deducted amount is automatically restored to the wallet. |
| Financial Consistency | All wallet operations are executed within Prisma database transactions. |

---

# HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Request processed successfully |
| 201 | Resource created successfully |
| 400 | Validation or business rule violation |
| 404 | Resource not found |
| 500 | Internal server error |