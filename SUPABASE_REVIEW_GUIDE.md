# APEX OS — Project & Supabase Review Study Guide

> This guide is designed to prepare you for your project presentation or review. It explains the entire architecture, how Supabase works under the hood, and provides word-for-word answers to likely reviewer questions.

---

## 1. Executive Summary & 30-Second Elevator Pitch

> *"APEX OS is a full-stack personal management system combining task tracking, habit consistency streaks, and smart note-taking. It is built with **React (Vite)** on the frontend and powered by **Supabase** as the Backend-as-a-Service (BaaS). All authentication is managed via Supabase Auth with JSON Web Tokens (JWTs), and user data is isolated at the database level using PostgreSQL **Row Level Security (RLS)** so users can only ever access their own records."*

---

## 2. System Architecture & Workflow

```
[User in Browser]
       │
       ▼
[React 19 + Vite Frontend (APEX OS)]
       │
       ▼
[@supabase/supabase-js Client]
       │
   ┌───┴───────────────────────────────┐
   │                                   │
   ▼                                   ▼
[Supabase Auth (GoTrue)]     [PostgreSQL Database (Supabase)]
 - Issues JWT Access Token    - Tables: notes, tasks, habits
 - Manages Refresh Tokens     - Enforces Row Level Security (RLS)
 - Stores auth.users          - auth.uid() = user_id
```

---

## 3. Core Supabase Building Blocks (What You Must Know)

### A. Supabase Client Initialization (`src/lib/supabaseClient.js`)
* **What it does**: Establishes the bridge between React and your Supabase cloud backend.
* **How it works**:
  ```javascript
  import { createClient } from '@supabase/supabase-js'

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

  export const supabase = createClient(supabaseUrl, supabaseKey)
  ```
* **Reviewer Tip**: 
  - `supabaseUrl` is your project's unique API gateway.
  - `supabaseKey` (Anon / Publishable key) is safe to be exposed in the browser because security is not handled by hiding keys — it is enforced at the database level by **Row Level Security (RLS)**.

---

### B. Supabase Authentication (`src/components/Auth.jsx` & `src/App.jsx`)
Supabase uses **GoTrue**, an open-source auth server.

1. **User Registration (`signUp`)**:
   ```javascript
   const { data, error } = await supabase.auth.signUp({ email, password })
   ```
   Supabase hashes the password using `bcrypt`, creates a record in the internal `auth.users` table, and sends a confirmation email (if email verification is enabled) or immediately establishes a session.

2. **User Login (`signInWithPassword`)**:
   ```javascript
   const { data, error } = await supabase.auth.signInWithPassword({ email, password })
   ```
   Validates credentials and returns an **Access Token (JWT)** and **Refresh Token**.

3. **Active Session Listener (`onAuthStateChange`)**:
   In `App.jsx`, we listen for session changes reactively:
   ```javascript
   useEffect(() => {
     const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
       setSession(newSession)
       setLoading(false)
     })
     return () => data.subscription.unsubscribe()
   }, [])
   ```
   - Whenever the user logs in, logs out, or the JWT refreshes automatically in the background, this listener fires and updates the React state.
   - Tokens are stored securely in browser `localStorage` by default by the Supabase SDK.

4. **Sign Out (`signOut`)**:
   ```javascript
   await supabase.auth.signOut()
   ```
   Wipes the local tokens and triggers `onAuthStateChange` with `newSession = null`, immediately resetting the UI to the Auth screen.

---

### C. PostgreSQL Database Schema & Relationships (`supabase_schema.sql`)

There are three primary application tables:
1. **`notes`**: Stores title, content, `is_pinned`, `color`, and `tag`.
2. **`tasks`**: Stores title, description, `status` (`todo`, `in_progress`, `completed`), `priority` (`high`, `medium`, `low`), and `due_date`.
3. **`habits`**: Stores routine title, emoji, current streak count, and `history` (JSONB array of completion dates).

#### Relational Integrity (Foreign Key):
Each table has a `user_id` column linked to Supabase's authentication table:
```sql
user_id UUID DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE
```
* **`DEFAULT auth.uid()`**: Automatically assigns the logged-in user's UUID when inserting a row.
* **`REFERENCES auth.users(id)`**: Ensures referential integrity; a record cannot belong to a non-existent user.
* **`ON DELETE CASCADE`**: If a user account is deleted, all their notes, tasks, and habits are automatically purged from the database.

---

### D. Row Level Security (RLS) — The Crown Jewel of Supabase

> **If the reviewer asks: *"How do you prevent User A from seeing or editing User B's data?"*, your answer is Row Level Security (RLS).**

In standard relational databases without RLS, your backend code must manually write `WHERE user_id = current_user_id` on every query. If a developer forgets that `WHERE` clause, private data leaks.

With Supabase RLS, the database itself enforces security:
```sql
-- 1. Enable RLS on the table
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- 2. Define policy
CREATE POLICY "Users can manage their own notes"
ON public.notes FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
```

* **`auth.uid()`**: A Supabase SQL function that extracts the user's ID directly from the validated JWT attached to the HTTP request.
* **`USING (...)`**: Controls which existing rows the user can **read, update, or delete**.
* **`WITH CHECK (...)`**: Controls what new rows the user can **insert**.

---

### E. CRUD Operations (`src/lib/dataService.js`)

Here is how React talks to Supabase tables:

| Action | Supabase SDK Code | SQL Equivalent |
|---|---|---|
| **Read (Fetch)** | `supabase.from('tasks').select('*').order('created_at', { ascending: false })` | `SELECT * FROM tasks ORDER BY created_at DESC;` |
| **Create (Insert)** | `supabase.from('tasks').insert(payload).select().single()` | `INSERT INTO tasks (...) VALUES (...) RETURNING *;` |
| **Update** | `supabase.from('tasks').update(updates).eq('id', id)` | `UPDATE tasks SET ... WHERE id = :id;` |
| **Delete** | `supabase.from('tasks').delete().eq('id', id)` | `DELETE FROM tasks WHERE id = :id;` |

---

## 4. Reviewer Q&A Cheat Sheet (Top Questions & Answers)

### Q1: What is Supabase and why did you choose it over Firebase or a custom backend?
**Your Answer**:
> *"Supabase is an open-source Firebase alternative built on top of PostgreSQL. Unlike Firebase which uses NoSQL (Firestore), Supabase gives us a relational SQL database with full ACID compliance, foreign keys, and complex querying. It also provides built-in Authentication, Storage, and Realtime out of the box, drastically reducing backend boilerplate."*

### Q2: Why is the Supabase Anon Key safe to expose in the frontend code?
**Your Answer**:
> *"The Anon/Publishable key is designed for public clients. Security in Supabase does not rely on hiding the API key. Instead, security is enforced at the database layer using **Row Level Security (RLS)**. Every request sent by the client includes the user's JWT. PostgreSQL inspects that token and ensures the user can only read or write rows that belong to their `auth.uid()`."*

### Q3: How does the application handle session persistence?
**Your Answer**:
> *"The Supabase JS client automatically caches the JWT and refresh token in the browser's `localStorage`. When the page reloads, `onAuthStateChange` immediately detects the existing valid session and restores the user's state without requiring them to log in again. When the access token expires (typically after 1 hour), the SDK automatically exchanges the refresh token for a new access token in the background."*

### Q4: What happens if a user account is deleted?
**Your Answer**:
> *"Because our tables define `user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE`, PostgreSQL automatically deletes all tasks, habits, and notes belonging to that user to prevent orphaned records."*

### Q5: How is offline or un-migrated schema resilience handled?
**Your Answer**:
> *"In `dataService.js`, our API calls are wrapped in robust error handling. If a cloud table has not yet been provisioned or there is a temporary network glitch, the service falls back to user-scoped `localStorage`. This ensures the UI remains fully responsive without crashing."*

---

## 5. Live Demo Checklist (How to impress the reviewer)

1. **Step 1: Open the App**: Show the login / registration screen with clean feature badges.
2. **Step 2: Sign In / Create Account**: Demonstrate the authentication transition and inspect the browser network tab to point out the Supabase Auth POST request.
3. **Step 3: Show the Dashboard**: Highlight the greeting, completion metrics (percentage bar), and habit streak flame.
4. **Step 4: Create a Task**: Add a high-priority task, cycle its status (`Todo` ➔ `In Progress` ➔ `Completed`), and show how the progress bar on the Dashboard automatically updates.
5. **Step 5: Create a Note**: Choose an accent color (e.g. Emerald or Indigo), pin it to the top, and demonstrate the 1-click clipboard copy with toast feedback.
6. **Step 6: Show `supabase_schema.sql`**: Walk the reviewer through your SQL file to demonstrate your understanding of PostgreSQL tables, constraints, foreign keys, and RLS policies.
