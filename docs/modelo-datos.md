# Modelo de datos inicial

## Account

- id
- businessName
- ownerName
- phone
- plan
- createdAt

## User

- id
- accountId
- name
- email
- passwordHash
- role
- createdAt

## Product

- id
- accountId
- name
- category
- sku
- purchasePrice
- salePrice
- stock
- minStock
- active
- createdAt

## Sale

- id
- accountId
- customerId
- subtotal
- discount
- total
- paymentMethod
- status
- createdAt

## SaleItem

- id
- saleId
- productId
- quantity
- unitPrice
- costPrice
- total

## Expense

- id
- accountId
- category
- amount
- note
- createdAt

## Customer

- id
- accountId
- name
- phone
- email
- balance
- createdAt

## Payment

- id
- accountId
- customerId
- amount
- note
- createdAt
