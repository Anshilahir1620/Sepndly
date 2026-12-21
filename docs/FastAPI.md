# Spendly frontend contract

Implement these routes in FastAPI under /api/v1. Set NEXT_PUBLIC_API_BASE to the full prefix without a trailing slash. Use the same hostname for both local apps. For example, localhost:3000 and localhost:8000. Prefer same-site HTTPS hosting in production. Allow the exact web origin with credentials and allow X-Spendly and Content-Type. Validate Origin and require the custom header on writes for CSRF protection. The frontend sends cookies with every request.

## Google only

Register a Web OAuth client in Google Cloud with http://localhost, http://localhost:3000 and your actual production origin. Copy the public ID into NEXT_PUBLIC_GOOGLE_CLIENT_ID. Use five tables (users, expenses, categories, loans, repayments). No passwords or sessions table.

| Route | Contract |
|---|---|
| POST /auth/google | JSON {credential} containing the Google ID token. Verify signature, audience, expiry, issuer and verified email on the server. Identify by sub in users.google_id. Create a user only on first verified login. Set a 30-minute HttpOnly JWT cookie with Secure in production and appropriate SameSite policy. Return 204. |
| POST /auth/logout | Clear the same cookie and return 204. A copied JWT remains valid until expiry. |
| GET /me | Return name, email, created_at ISO timestamp, optional phone, city and photo_url. Return 401 for missing or expired JWT. |
| PATCH /me | JSON {name,phone,city}. Keep email Google-managed. |
| PUT /me/photo | Multipart photo. Validate bytes, dimensions and size. Store outside MySQL. Return the new image URL through GET /me. |
| DELETE /me/photo | Remove custom photo. |

## Ledger

All money fields are integer paise. Use ISO dates (YYYY-MM-DD) and string IDs. Resolve category names to seeded category IDs. Serialize SQL description as name and expense_date as date. Serialize loan start_date as start, due_date as due, interest_rate_bps as bps and the sum of repayments as paid. Scope all queries to the authenticated user.

| Route | Body or result |
|---|---|
| GET /expenses | Query from, to, page, size. Return {items,total_count}. Each item has id, name, date, amount, category. Sort by date and ID descending. |
| POST /expenses | {name,date,amount,category} |
| PATCH /expenses/{id} | Same editable fields |
| DELETE /expenses/{id} | 204 |
| GET /loans | Query page, size. Return {items,total_count}. Each loan has id, lender, borrower, amount, bps, start, due, paid. |
| POST /loans | {lender,borrower,amount,bps,start,due} |
| DELETE /loans/{id} | Reject loans with repayments. |
| POST /loans/{id}/repayments | {amount,paid_on,request_id}. Lock the owned loan, enforce unique request ID per loan and reject overpayment. |

Successful writes can return 204 or JSON. For errors send a safe string in detail. Use annual simple interest fixed at creation. Calculate (amount * bps * days + 1825000) // 3650000 in Python. Enforce 1–3650 days, positive principal and 0–10000 bps. Never trust a client-computed total.

The adapter reads paged history into memory to calculate the dashboard. For large ledgers switch to server-side summaries and date filtering. Profile edits and photo uploads are separate writes and can partially succeed. Refresh after errors. No real FastAPI server, OAuth credentials or database are included.
