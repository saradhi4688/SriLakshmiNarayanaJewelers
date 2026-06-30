import { NextResponse } from 'next/server';
import { pool, withTransaction } from '@/backend/lib/db';
import { getSession } from '@/backend/lib/auth';
import { eventBus } from '@/backend/lib/event-bus';
import { uploadImage, deleteImage } from '@/backend/lib/cloudinary';

export const dynamic = 'force-dynamic';

function extractPublicId(url: string): string | null {
  try {
    const parts = url.split('/');
    const filename = parts[parts.length - 1];
    const folderPath = parts.slice(parts.indexOf('upload') + 2, parts.length - 1).join('/');
    const nameWithoutExt = filename.split('.')[0];
    return folderPath ? `${folderPath}/${nameWithoutExt}` : nameWithoutExt;
  } catch (e) {
    return null;
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'admin' && session.role !== 'employee')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const id = (await params).id;
    const body = await req.json();
    const { 
      title, 
      category_id, 
      weight_grams, 
      va_percentage, 
      price_inr, 
      status, 
      image_base64,
      description,
      stock_count,
      specifications
    } = body;

    // Strict Input Validation
    if (weight_grams !== undefined && Number(weight_grams) < 0) return NextResponse.json({ error: 'Weight must be positive' }, { status: 400 });
    if (price_inr !== undefined && Number(price_inr) < 0) return NextResponse.json({ error: 'Price must be positive' }, { status: 400 });
    if (stock_count !== undefined && Number(stock_count) < 0) return NextResponse.json({ error: 'Stock must be positive' }, { status: 400 });

    // Fetch existing product to know current image URL
    const client = await pool.connect();
    let oldProduct;
    try {
      const existing = await client.query('SELECT * FROM products WHERE id = $1', [id]);
      oldProduct = existing.rows[0];
    } finally {
      client.release();
    }

    if (!oldProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    let newImageUrl = oldProduct.cloudinary_url;
    let newCloudinaryPublicId = oldProduct.cloudinary_public_id;

    // 1. Upload new image if provided
    if (image_base64) {
      try {
        const cloudinaryResult = await uploadImage(image_base64, 'sln-jewels/products');
        newImageUrl = cloudinaryResult.url;
        newCloudinaryPublicId = cloudinaryResult.publicId;
      } catch (error) {
        return NextResponse.json({ error: 'Failed to upload new image' }, { status: 500 });
      }
    }

    // 2. Perform Database Transaction
    try {
      const updatedProduct = await withTransaction(async (tx) => {
        const res = await tx.query(
          `UPDATE products SET 
            title = COALESCE($1, title),
            category_id = COALESCE($2, category_id),
            weight_grams = COALESCE($3, weight_grams),
            va_percentage = COALESCE($4, va_percentage),
            price_inr = COALESCE($5, price_inr),
            status = COALESCE($6, status),
            description = COALESCE($7, description),
            stock_count = COALESCE($8, stock_count),
            specifications = COALESCE($9, specifications),
            cloudinary_url = $10,
            cloudinary_public_id = $11
           WHERE id = $12 RETURNING *`,
          [
            title, category_id, weight_grams, va_percentage, price_inr, status, 
            description, stock_count, specifications ? JSON.stringify(specifications) : null,
            newImageUrl, newCloudinaryPublicId, id
          ]
        );
        return res.rows[0];
      });

      // 3. If image was changed, safely delete the old one from Cloudinary
      if (image_base64 && oldProduct.image_url) {
        const oldPublicId = extractPublicId(oldProduct.image_url);
        if (oldPublicId) {
          await deleteImage(oldPublicId);
        }
      }

      eventBus.broadcast('PRODUCT_MUTATION', { action: 'UPDATE', product: updatedProduct });

      const { logActivity } = await import('@/backend/lib/audit');
      await logActivity({
        userId: session.id,
        userName: session.username,
        role: session.role,
        actionType: 'UPDATE',
        entityType: 'PRODUCT',
        entityId: id,
        previousValue: oldProduct,
        newValue: updatedProduct
      });

      return NextResponse.json({ success: true, product: updatedProduct });

    } catch (dbError) {
      console.error('Update transaction failed:', dbError);
      
      // Rollback Cloudinary if we uploaded a new image but DB failed
      if (newCloudinaryPublicId) {
        await deleteImage(newCloudinaryPublicId);
      }
      
      return NextResponse.json({ error: 'Database transaction failed' }, { status: 500 });
    }

  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'admin' && session.role !== 'employee')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const id = (await params).id;

    // Get the product first to get the image URL
    const client = await pool.connect();
    let product;
    try {
      const res = await client.query('SELECT cloudinary_url, cloudinary_public_id FROM products WHERE id = $1', [id]);
      product = res.rows[0];
    } finally {
      client.release();
    }

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Perform Delete Transaction
    try {
      const deletedProduct = await withTransaction(async (tx) => {
        const res = await tx.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);
        return res.rows[0];
      });

      // Safely delete image ONLY after successful DB deletion
      if (product.cloudinary_public_id) {
        await deleteImage(product.cloudinary_public_id);
      }

      eventBus.broadcast('PRODUCT_MUTATION', { action: 'DELETE', product: deletedProduct });

      const { logActivity } = await import('@/backend/lib/audit');
      await logActivity({
        userId: session.id,
        userName: session.username,
        role: session.role,
        actionType: 'DELETE',
        entityType: 'PRODUCT',
        entityId: id,
        previousValue: deletedProduct
      });

      return NextResponse.json({ success: true, message: 'Product successfully deleted' });

    } catch (dbError) {
      console.error('Delete transaction failed:', dbError);
      return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
