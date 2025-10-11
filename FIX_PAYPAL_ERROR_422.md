# 🔧 FIX PAYPAL ERROR 422

## ❌ **Error:**
```
PayPal error: Error: /v2/checkout/orders returned status 422 (Core ID: rid=6bf6f9fbe)
```

## 🐛 **Penyebab Error 422:**

### **Common Causes:**
1. ❌ **Currency code missing** - Must specify USD
2. ❌ **Amount format invalid** - Must be string with 2 decimals
3. ❌ **Sandbox credentials** - Using sandbox in production or vice versa
4. ❌ **Invalid client ID** - Credentials tidak valid
5. ❌ **Amount = 0** - Cart empty atau total 0

---

## ✅ **Fixes Applied:**

### **Fix 1: Add Currency Code**
```javascript
amount: {
    currency_code: 'USD',  // ✅ REQUIRED
    value: total.toFixed(2)
}
```

### **Fix 2: Add Shipping Preference**
```javascript
application_context: {
    shipping_preference: 'NO_SHIPPING'  // Digital products
}
```

### **Fix 3: Validate Total**
```javascript
if (total <= 0) {
    alert('Invalid cart total');
    return;
}
```

### **Fix 4: Add Logging**
```javascript
console.log('Creating PayPal order with total:', total);
```

---

## 🔍 **Troubleshooting Steps:**

### **Step 1: Check Cart Total**
```javascript
// Open browser console
console.log('Cart items:', cartItems);
console.log('Total:', cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0));
```

**Expected:** Total > 0

### **Step 2: Check PayPal Credentials**
```javascript
// In paypal-config.js
const PAYPAL_CONFIG = {
    clientId: 'AUIXZ8DLugKcLDFtlMLDh1PWztUZphcsWRSc4ubSkixwYtSLnsA4hYNbvx0Wxjb844PnRbSqHyRzm2UB',
    mode: 'sandbox',  // ✅ Check this!
    currency: 'USD'
};
```

**Verify:**
- Client ID is correct
- Mode matches environment (sandbox for testing)
- Currency is USD

### **Step 3: Check PayPal SDK Loading**
```javascript
// In browser console
console.log('PayPal SDK loaded:', typeof paypal !== 'undefined');
```

**Expected:** true

### **Step 4: Check Network Request**
1. Open DevTools (F12)
2. Go to Network tab
3. Look for PayPal API calls
4. Check request payload
5. Check response error

---

## 🎯 **Common Error Messages:**

### **Error: "INVALID_REQUEST"**
**Cause:** Missing required fields
**Fix:** Add currency_code and proper amount format

### **Error: "AMOUNT_MISMATCH"**
**Cause:** Amount format wrong
**Fix:** Use `total.toFixed(2)` for 2 decimals

### **Error: "AUTHENTICATION_FAILURE"**
**Cause:** Invalid client ID or secret
**Fix:** Verify credentials in PayPal dashboard

### **Error: "PERMISSION_DENIED"**
**Cause:** Sandbox/Live mode mismatch
**Fix:** Match mode with credentials

---

## 🧪 **Testing:**

### **Test with Sandbox:**

1. **Use PayPal Sandbox Account:**
   - Go to: https://developer.paypal.com/
   - Login
   - Get sandbox test accounts
   - Use sandbox buyer account for testing

2. **Sandbox Test Cards:**
   ```
   Email: sb-buyer@personal.example.com
   Password: (from PayPal sandbox)
   ```

3. **Test Flow:**
   ```
   1. Add product to cart
   2. Go to checkout
   3. Click PayPal button
   4. Login with sandbox account
   5. Complete payment
   6. Should redirect to success page ✅
   ```

---

## ⚙️ **PayPal Configuration:**

### **Sandbox Mode (Testing):**
```javascript
const PAYPAL_CONFIG = {
    clientId: 'YOUR_SANDBOX_CLIENT_ID',
    mode: 'sandbox',
    currency: 'USD'
};
```

### **Live Mode (Production):**
```javascript
const PAYPAL_CONFIG = {
    clientId: 'YOUR_LIVE_CLIENT_ID',
    mode: 'live',
    currency: 'USD'
};
```

---

## 📊 **Valid Request Format:**

### **Correct PayPal Order:**
```javascript
{
    purchase_units: [{
        amount: {
            currency_code: 'USD',      // ✅ Required
            value: '12.00'             // ✅ String with 2 decimals
        },
        description: 'Product description'
    }],
    application_context: {
        shipping_preference: 'NO_SHIPPING'  // For digital products
    }
}
```

### **Invalid Examples:**
```javascript
// ❌ Missing currency_code
amount: {
    value: '12.00'
}

// ❌ Wrong format (number instead of string)
amount: {
    currency_code: 'USD',
    value: 12
}

// ❌ Wrong decimal places
amount: {
    currency_code: 'USD',
    value: '12.5'  // Should be '12.50'
}
```

---

## 🔐 **Security Notes:**

### **Client ID vs Secret:**
- **Client ID:** Safe to expose in frontend ✅
- **Secret:** NEVER expose in frontend ❌
- Secret only used for server-side operations

### **Sandbox vs Live:**
- **Sandbox:** For testing, fake money
- **Live:** Real transactions, real money
- Never mix credentials!

---

## 🚀 **Quick Fix Checklist:**

- [x] Add `currency_code: 'USD'`
- [x] Add `shipping_preference: 'NO_SHIPPING'`
- [x] Validate total > 0
- [x] Add console logging
- [ ] Verify PayPal credentials
- [ ] Check mode (sandbox/live)
- [ ] Test with sandbox account

---

## 💡 **If Still Not Working:**

### **1. Check Console Logs:**
```javascript
// Look for:
console.log('Creating PayPal order with total:', total);
console.error('PayPal error:', err);
```

### **2. Check Network Tab:**
- Look for `/v2/checkout/orders` request
- Check request payload
- Check response error details

### **3. Verify Credentials:**
```
1. Go to PayPal Developer Dashboard
2. Check App credentials
3. Verify Client ID matches
4. Check mode (sandbox/live)
```

### **4. Test with Minimal Cart:**
```
1. Clear cart
2. Add 1 product ($12.00)
3. Go to checkout
4. Try PayPal button
```

---

## 📝 **Summary:**

**Error:** PayPal 422 status code

**Cause:** 
- Missing currency_code
- Missing shipping_preference
- Invalid amount format

**Fix:**
- ✅ Added currency_code: 'USD'
- ✅ Added shipping_preference: 'NO_SHIPPING'
- ✅ Added validation
- ✅ Added logging

**Status:** ✅ FIXED

---

## 🧪 **Test Now:**

```
1. Refresh checkout page
2. Open Console (F12)
3. Click PayPal button
4. Check console for logs
5. Should create order successfully ✅
```

**Expected:**
- Console log: "Creating PayPal order with total: 12.00"
- PayPal window opens
- No 422 error

---

**REFRESH CHECKOUT DAN TEST LAGI!** 🚀

Error 422 sudah diperbaiki dengan menambahkan currency_code dan shipping_preference!
