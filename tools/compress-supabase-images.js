// This script is for one-time use to compress existing images in Supabase storage.
// It requires Node.js and several packages to be installed.
//
// HOW TO USE:
// 1. Install dependencies: npm install @supabase/supabase-js axios sharp
// 2. Run in simulation mode first: node tools/compress-supabase-images.js --dry-run
// 3. Review the output. If everything looks correct, run for real:
// 4. Run for real: node tools/compress-supabase-images.js --execute

const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// Load Supabase config (this is a simplified loader, adjust path if needed)
const configPath = path.resolve(__dirname, '../js/supabase-config.js');
const configContent = fs.readFileSync(configPath, 'utf-8');

const SUPABASE_URL = configContent.match(/const SUPABASE_URL = '([^']+)';/)[1];
const SUPABASE_ANON_KEY = configContent.match(/const SUPABASE_ANON_KEY = '([^']+)';/)[1];

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error('Could not read Supabase credentials from config file.');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const BUCKET_NAME = 'product-images';
const CONCURRENCY = 5; // Number of parallel operations

async function main() {
    const args = process.argv.slice(2);
    const isDryRun = args.includes('--dry-run') || !args.includes('--execute');

    if (isDryRun) {
        console.log('\nRunning in DRY-RUN mode. No files will be changed.');
        console.log('To run for real, use the --execute flag.\n');
    } else {
        console.log('\nRunning in EXECUTE mode. Files will be overwritten.\n');
    }

    try {
        console.log('Fetching all images from the database...');
        const { data: images, error } = await supabase
            .from('product_images')
            .select('id, image_url');

        if (error) throw error;

        if (!images || images.length === 0) {
            console.log('No images found in the database.');
            return;
        }

        console.log(`Found ${images.length} total images to process.\n`);

        const chunks = [];
        for (let i = 0; i < images.length; i += CONCURRENCY) {
            chunks.push(images.slice(i, i + CONCURRENCY));
        }

        let totalOriginalSize = 0;
        let totalCompressedSize = 0;
        let processedCount = 0;

        for (const chunk of chunks) {
            await Promise.all(chunk.map(async (image) => {
                try {
                    const imageUrl = image.image_url;
                    const fileName = imageUrl.split('/').pop();

                    // 1. Download the image
                    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
                    const originalBuffer = Buffer.from(response.data, 'binary');
                    const originalSize = originalBuffer.length;
                    totalOriginalSize += originalSize;

                    // 2. Compress the image
                    const compressedBuffer = await sharp(originalBuffer)
                        .jpeg({ quality: 80, progressive: true })
                        .png({ quality: 80, compressionLevel: 8 })
                        .toBuffer();
                    
                    const compressedSize = compressedBuffer.length;
                    totalCompressedSize += compressedSize;
                    const savings = originalSize - compressedSize;

                    console.log(`[${++processedCount}/${images.length}] Processing ${fileName}:`);
                    console.log(`  Original: ${(originalSize / 1024).toFixed(2)} KB | Compressed: ${(compressedSize / 1024).toFixed(2)} KB | Saved: ${(savings / 1024).toFixed(2)} KB (${((savings / originalSize) * 100).toFixed(2)}%)`);

                    // 3. Re-upload if not in dry-run mode
                    if (!isDryRun) {
                        const { error: uploadError } = await supabase.storage
                            .from(BUCKET_NAME)
                            .upload(fileName, compressedBuffer, { 
                                contentType: response.headers['content-type'],
                                upsert: true // Overwrite existing file
                            });

                        if (uploadError) {
                            console.error(`  ❌ Failed to re-upload ${fileName}:`, uploadError.message);
                        } else {
                            console.log(`  ✅ Successfully re-uploaded ${fileName}.`);
                        }
                    }

                } catch (err) {
                    console.error(`  ❌ Error processing image ${image.image_url}:`, err.message);
                }
            }));
        }

        console.log('\n--- Compression Summary ---');
        console.log(`Total images processed: ${processedCount}`);
        console.log(`Total original size: ${(totalOriginalSize / 1024 / 1024).toFixed(2)} MB`);
        console.log(`Total compressed size: ${(totalCompressedSize / 1024 / 1024).toFixed(2)} MB`);
        const totalSavings = totalOriginalSize - totalCompressedSize;
        console.log(`Total savings: ${(totalSavings / 1024 / 1024).toFixed(2)} MB (${((totalSavings / totalOriginalSize) * 100).toFixed(2)}%)`);
        console.log('--------------------------\n');

    } catch (err) {
        console.error('An unexpected error occurred:', err);
    }
}

main();
