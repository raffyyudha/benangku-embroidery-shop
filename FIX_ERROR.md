# ❌ Fix Error: "column is_admin does not exist"

## 🔍 Problem:

Error ini terjadi karena table `profiles` belum lengkap atau belum dibuat dengan benar.

```
ERROR: column "is_admin" of relation "profiles" does not exist
```

---

## ✅ Solution: 2 Options

### **OPTION 1: Run fix_profiles_table.sql** (RECOMMENDED - Quick Fix)

**Langkah:**
```
1. Buka Supabase Dashboard
2. SQL Editor → New Query
3. Copy SEMUA isi file: fix_profiles_table.sql
4. Paste → RUN
5. Wait for success message
6. Then run: set_admin.sql (yang sudah di-update)
```

**Apa yang dilakukan:**
- ✅ Check if profiles table exists, create if not
- ✅ Add missing column: is_admin
- ✅ Add missing column: updated_at
- ✅ Add missing column: avatar_url
- ✅ Add missing column: full_name
- ✅ Enable RLS (Row Level Security)
- ✅ Create policies
- ✅ Create trigger for auto-create profile on signup
- ✅ Verify table structure

**Expected Output:**
```
NOTICE: Profiles table already exists
NOTICE: Column is_admin added
NOTICE: Column updated_at added
...
Success. 5 rows returned
```

---

### **OPTION 2: Run Full database_setup.sql** (Complete Setup)

**Jika Option 1 gagal, jalankan full setup:**

```
1. Buka Supabase Dashboard
2. SQL Editor → New Query
3. Copy SEMUA isi file: database_setup.sql
4. Paste → RUN
5. Wait ~30 seconds
6. Verify: Table Editor → should see 15 tables
```

**Catatan:**
- Jika table sudah ada, akan error "already exists" → **NORMAL! Skip aja**
- Yang penting profiles table ter-create dengan lengkap

---

## 🧪 Verify Fix:

### Test 1: Check Table Structure
```sql
-- Run this in SQL Editor
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles'
ORDER BY ordinal_position;
```

**Expected Output:**
```
id          | uuid
email       | text
full_name   | text
avatar_url  | text
is_admin    | boolean     ← MUST EXIST!
created_at  | timestamp with time zone
updated_at  | timestamp with time zone
```

### Test 2: Check if is_admin Column Exists
```sql
-- Run this in SQL Editor
SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' 
    AND column_name = 'is_admin'
) as column_exists;
```

**Expected Output:**
```
column_exists: true   ← MUST BE TRUE!
```

---

## 🎯 After Fix, Set Admin:

### Updated set_admin.sql (Already Fixed!)

File `set_admin.sql` sudah saya update dengan auto-check. Sekarang akan:
1. Check if is_admin column exists
2. Create column if not exists
3. Set user as admin
4. Verify

**Run ini setelah fix:**
```
1. SQL Editor → New Query
2. Copy isi: set_admin.sql (yang baru)
3. Paste → RUN
4. Expected: UPDATE 1 + 1 row returned with is_admin = true ✅
```

---

## 📋 Complete Step-by-Step:

### STEP 1: Fix Profiles Table
```
File: fix_profiles_table.sql
Action: Copy all → Paste in SQL Editor → RUN
Expected: Success messages + table structure shown
```

### STEP 2: Register User (If Not Yet)
```
1. Buka: index.html
2. Register: raffyyudha18@gmail.com
3. Verify email
4. Login
```

### STEP 3: Set Admin
```
File: set_admin.sql (updated version)
Action: Copy all → Paste in SQL Editor → RUN
Expected: UPDATE 1 + SELECT showing is_admin = true
```

### STEP 4: Verify Admin Access
```
1. Buka: admin/dashboard.html
2. Should load successfully ✅
3. Check: Name "Raffy Yudha" appears top right
```

---

## 🐛 Still Got Error?

### Error: "relation profiles does not exist"
**Solution:** Run `database_setup.sql` first

### Error: "user does not exist" 
**Solution:** Register at index.html first, then run set_admin.sql

### Error: "UPDATE 0" (no rows updated)
**Solution:** User with that email doesn't exist. Check:
```sql
SELECT * FROM profiles;
-- If empty, register at index.html first
```

### Error: "permission denied"
**Solution:** Make sure you're logged in as project owner in Supabase

---

## 🔥 Quick Commands:

### Check Profiles Table:
```sql
SELECT * FROM profiles;
```

### Check Table Structure:
```sql
\d profiles
-- OR
SELECT column_name, data_type FROM information_schema.columns 
WHERE table_name = 'profiles';
```

### Manual Add is_admin Column:
```sql
ALTER TABLE profiles ADD COLUMN is_admin BOOLEAN DEFAULT false;
```

### Manual Set Admin:
```sql
UPDATE profiles SET is_admin = true WHERE email = 'raffyyudha18@gmail.com';
```

### Verify Admin:
```sql
SELECT email, is_admin FROM profiles WHERE email = 'raffyyudha18@gmail.com';
```

---

## ✅ Summary:

**Problem:** Table profiles tidak lengkap / missing column is_admin

**Solution:**
1. ✅ Run `fix_profiles_table.sql` (quick fix)
2. ✅ Run `set_admin.sql` (updated version with auto-check)
3. ✅ Access `admin/dashboard.html`

**Files:**
- ✅ `fix_profiles_table.sql` - Fix incomplete profiles table
- ✅ `set_admin.sql` - Set user as admin (updated with auto-check)
- ✅ `database_setup.sql` - Full database setup (if needed)

---

**Run fix_profiles_table.sql sekarang, lalu set_admin.sql!** 🚀
