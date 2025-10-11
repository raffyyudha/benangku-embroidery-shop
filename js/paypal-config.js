// =====================================================
// PAYPAL CONFIGURATION
// =====================================================

const PAYPAL_CONFIG = {
    clientId: 'AUIXZ8DLugKcLDFtlMLDh1PWztUZphcsWRSc4ubSkixwYtSLnsA4hYNbvx0Wxjb844PnRbSqHyRzm2UB',
    secretId: 'EHSrDhyyRPLeSgkkHN3r3Gs7ZvdIMEEdf-zMuinxA1PnZdPUwdzQECczY2wzL1owOt5BKoL6KszTGeao',
    mode: 'sandbox', // Change to 'live' for production
    currency: 'USD'
};

// Initialize PayPal SDK
function initPayPal() {
    return new Promise((resolve, reject) => {
        if (window.paypal) {
            resolve(window.paypal);
            return;
        }

        const script = document.createElement('script');
        script.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CONFIG.clientId}&currency=${PAYPAL_CONFIG.currency}`;
        script.onload = () => resolve(window.paypal);
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// Create PayPal order
async function createPayPalOrder(orderData) {
    try {
        // Minimal insert to support multiple schemas
        const { data, error } = await supabase
            .from('orders')
            .insert({
                user_id: orderData.userId,
                total_amount: orderData.totalAmount,
                status: 'pending'
            })
            .select()
            .single();

        if (error) throw error;

        // Insert order items
        const orderItems = orderData.items.map(item => ({
            order_id: data.id,
            product_id: item.productId,
            quantity: item.quantity,
            price: item.price
        }));

        const { error: itemsError } = await supabase
            .from('order_items')
            .insert(orderItems);

        if (itemsError) throw itemsError;

        return data;
    } catch (error) {
        console.error('Error creating order:', error);
        throw error;
    }
}

// Update order status after payment
async function updateOrderStatus(orderId, status, paypalOrderId = null) {
    try {
        // Try extended update first
        const base = { status: status, updated_at: new Date().toISOString() };
        const extended = { ...base };
        if (paypalOrderId) extended.paypal_order_id = paypalOrderId;
        if (status === 'paid') extended.paid_at = new Date().toISOString();

        let resp = await supabase.from('orders').update(extended).eq('id', orderId).select().single();
        if (resp.error) {
            // Fallback to minimal fields
            resp = await supabase.from('orders').update(base).eq('id', orderId).select().single();
        }
        if (resp.error) throw resp.error;
        return resp.data;
    } catch (error) {
        console.error('Error updating order status:', error);
        throw error;
    }
}

// Generate unique download link
async function generateDownloadLink(orderId, productId, userId) {
    try {
        const token = generateUniqueToken();
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 48); // 48 hours expiry
        // Try schema B: product_id, download_count, max_downloads
        let ins = await supabase.from('download_links').insert({
            order_id: orderId,
            product_id: productId,
            user_id: userId,
            token,
            download_count: 0,
            max_downloads: 3,
            expires_at: expiresAt.toISOString()
        }).select().single();
        if (ins.error) {
            // Fallback schema A: product_file_id, downloads_remaining
            let pfid = null;
            try {
                const { data: pf } = await supabase
                  .from('product_files')
                  .select('id')
                  .eq('product_id', productId)
                  .limit(1)
                  .single();
                pfid = pf?.id || null;
            } catch(_){}
            const alt = await supabase.from('download_links').insert({
                order_id: orderId,
                product_file_id: pfid,
                user_id: userId,
                token,
                downloads_remaining: 3,
                expires_at: expiresAt.toISOString()
            }).select().single();
            if (alt.error) throw alt.error;
        }
        return { url: `${window.location.origin}/download.html?token=${token}`, expiresAt };
    } catch (error) {
        console.error('Error generating download link:', error);
        throw error;
    }
}

// Generate unique token
function generateUniqueToken() {
    return 'dl_' + Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15) + 
           Date.now().toString(36);
}

// Send order confirmation email
async function sendOrderConfirmationEmail(orderData) {
    try {
        // This would integrate with your email service (SendGrid, Mailgun, etc.)
        console.log('Sending order confirmation email to:', orderData.userEmail);
        console.log('Order details:', orderData);
        
        // For now, just log. You'll need to implement actual email sending
        // using a service like SendGrid or create a Supabase Edge Function
        
        return true;
    } catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
}

// Verify download link
async function verifyDownloadLink(token) {
    try {
        // Try direct products relation (schema B)
        let q1 = await supabase.from('download_links')
          .select(`*, orders (status), products:product_id (title, is_exclusive, exclusive_tier_id, product_files (*))`)
          .eq('token', token)
          .maybeSingle();
        let row = q1.data;
        if (q1.error || !row) {
          // Fallback via product_files (schema A)
          const q2 = await supabase.from('download_links')
            .select(`*, orders (status), product_files:product_file_id (*, products (*, product_files (*)))`)
            .eq('token', token)
            .maybeSingle();
          if (q2.error) throw q2.error;
          row = q2.data;
          if (!row) return { valid:false, reason:'Invalid token' };
          // Normalize to .products for download.html
          row = { ...row, products: row.product_files?.products };
        } else {
          // normalize alias name to .products
          row = { ...row, products: row.products };
        }

        // Expiry
        if (row.expires_at && new Date(row.expires_at) < new Date()) {
          return { valid:false, reason:'Link expired' };
        }
        // Limit checks (support both schemas)
        const used = Number(row.download_count || 0);
        const max = row.max_downloads != null ? Number(row.max_downloads) : null;
        const remaining = row.downloads_remaining != null ? Number(row.downloads_remaining) : null;
        if ((max != null && used >= max) || (remaining != null && remaining <= 0)) {
          return { valid:false, reason:'Download limit reached' };
        }

        // Access: paid order OR exclusive membership
        let hasAccess = false;
        const product = row.products;
        if (row.order_id && row.orders && row.orders.status === 'paid') hasAccess = true;
        else if (!row.order_id && product && product.is_exclusive && product.exclusive_tier_id){
          const { data: userData } = await supabase.auth.getUser();
          const user = userData?.user; if (!user) return { valid:false, reason:'Login required' };
          const { data: access } = await supabase
            .from('member_tier_access')
            .select('expires_at')
            .eq('user_id', user.id)
            .eq('tier_id', product.exclusive_tier_id)
            .limit(1);
          const rowAcc = Array.isArray(access) ? access[0] : null;
          hasAccess = !!rowAcc && (!rowAcc.expires_at || new Date(rowAcc.expires_at) > new Date());
        }
        if (!hasAccess) return { valid:false, reason:'No access' };

        return { valid:true, data: row };
    } catch (error) {
        console.error('Error verifying download link:', error);
        return { valid: false, reason: 'Error verifying link' };
    }
}

// Increment download count
async function incrementDownloadCount(linkId) {
    try {
        const { error } = await supabase.rpc('increment_download_count', { link_id: linkId });
        if (!error) return true;
    } catch (error) {
        console.warn('RPC increment_download_count failed, trying fallback:', error?.message||error);
    }
    // Fallback for schemas without RPC
    try{
        const { data: row, error: selErr } = await supabase
            .from('download_links')
            .select('id, download_count, max_downloads, downloads_remaining')
            .eq('id', linkId)
            .single();
        if (selErr || !row) return false;

        if (row.downloads_remaining != null) {
            const current = Number(row.downloads_remaining||0);
            if (current <= 0) return false;
            const { error: updErr } = await supabase
                .from('download_links')
                .update({ downloads_remaining: current - 1 })
                .eq('id', linkId);
            return !updErr;
        }
        const used = Number(row.download_count || 0) + 1;
        const { error: updErr2 } = await supabase
            .from('download_links')
            .update({ download_count: used })
            .eq('id', linkId);
        return !updErr2;
    }catch(e){
        console.error('Fallback increment failed:', e);
        return false;
    }
}

console.log('✅ PayPal Config loaded');
