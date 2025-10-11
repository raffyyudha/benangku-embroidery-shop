// =====================================================
// LOAD BLOG POSTS FOR SIDEBAR
// =====================================================

async function loadBlogsSidebar() {
    try {
        console.log('📝 Loading blog posts for sidebar...');
        
        // Get latest 3 published blog posts
        const { data: blogs, error } = await supabase
            .from('blogs')
            .select(`
                id,
                title,
                slug,
                excerpt,
                featured_image,
                published_at
            `)
            .eq('status', 'published')
            .order('published_at', { ascending: false })
            .limit(3);
        
        if (error) {
            console.error('❌ Database error:', error);
            throw error;
        }
        
        console.log('✅ Blog posts fetched:', blogs?.length || 0);
        
        const container = document.getElementById('blog-posts-sidebar');
        
        if (!container) {
            console.error('❌ Container #blog-posts-sidebar not found');
            return;
        }
        
        if (!blogs || blogs.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 50px; color: #999;">
                    <i class="fa fa-newspaper-o" style="font-size: 48px; margin-bottom: 15px;"></i>
                    <p>No blog posts yet. Check back soon!</p>
                </div>
            `;
            return;
        }
        
        // Generate HTML for blog posts
        let html = '';
        blogs.forEach(blog => {
            const image = blog.featured_image || 'https://via.placeholder.com/400x300?text=Blog+Post';
            const excerpt = blog.excerpt || 'Read more about this topic...';
            const date = new Date(blog.published_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            
            html += `
                <div class="blog-post-item" style="margin-bottom: 25px; background: #2a2a2a; border-radius: 10px; overflow: hidden; border: 2px solid #3a3a3a; transition: all 0.3s ease;">
                    <a href="blog-detail.html?slug=${blog.slug}" style="text-decoration: none; display: block;">
                        <div class="blog-image" style="position: relative; height: 200px; overflow: hidden;">
                            <img src="${image}" alt="${blog.title}" 
                                 style="width: 100%; height: 100%; object-fit: cover; transition: all 0.5s ease;"
                                 onerror="this.src='https://via.placeholder.com/400x300?text=Blog+Post'">
                            <div class="blog-date" style="position: absolute; top: 15px; right: 15px; background: linear-gradient(135deg, #a8741a 0%, #d4af37 100%); color: white; padding: 8px 15px; border-radius: 20px; font-size: 12px; font-weight: 700; box-shadow: 0 2px 10px rgba(212, 175, 55, 0.4);">
                                <i class="fa fa-calendar"></i> ${date}
                            </div>
                        </div>
                        <div class="blog-content" style="padding: 20px;">
                            <h4 style="color: #fff; font-size: 16px; font-weight: 600; margin-bottom: 10px; line-height: 1.4; transition: all 0.3s ease;">
                                ${blog.title}
                            </h4>
                            <p style="color: #999; font-size: 13px; line-height: 1.6; margin-bottom: 15px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                                ${excerpt}
                            </p>
                            <div class="read-more" style="color: #d4af37; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">
                                Read More <i class="fa fa-arrow-right"></i>
                            </div>
                        </div>
                    </a>
                </div>
            `;
        });
        
        container.innerHTML = html;
        
        // Add hover effects
        const blogItems = container.querySelectorAll('.blog-post-item');
        blogItems.forEach(item => {
            item.addEventListener('mouseenter', function() {
                this.style.borderColor = '#d4af37';
                this.style.transform = 'translateY(-5px)';
                this.style.boxShadow = '0 8px 25px rgba(212, 175, 55, 0.3)';
                const img = this.querySelector('img');
                if (img) img.style.transform = 'scale(1.1)';
                const title = this.querySelector('h4');
                if (title) title.style.color = '#d4af37';
            });
            
            item.addEventListener('mouseleave', function() {
                this.style.borderColor = '#3a3a3a';
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = 'none';
                const img = this.querySelector('img');
                if (img) img.style.transform = 'scale(1)';
                const title = this.querySelector('h4');
                if (title) title.style.color = '#fff';
            });
        });
        
        console.log(`🎉 Successfully loaded ${blogs.length} blog posts!`);
        
    } catch (error) {
        console.error('Error loading blog posts:', error);
        const container = document.getElementById('blog-posts-sidebar');
        if (container) {
            container.innerHTML = `
                <div style="text-align: center; padding: 50px; color: #e74c3c;">
                    <i class="fa fa-exclamation-triangle" style="font-size: 48px; margin-bottom: 15px;"></i>
                    <p>Failed to load blog posts</p>
                </div>
            `;
        }
    }
}

// Load when page loads
if (typeof supabase !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        loadBlogsSidebar();
    });
}

// Export globally
window.loadBlogsSidebar = loadBlogsSidebar;
