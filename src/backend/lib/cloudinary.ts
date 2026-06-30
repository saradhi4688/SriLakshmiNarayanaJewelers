import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary using environment variables
// It automatically picks up CLOUDINARY_URL if available
cloudinary.config({
  secure: true
});

/**
 * Uploads an image to Cloudinary (supports base64 or file paths).
 * @param fileBufferOrBase64 The base64 string or file path
 * @param folder The target folder in Cloudinary
 * @returns The secure URL and public ID
 */
export async function uploadImage(fileBufferOrBase64: string, folder: string = 'sln-jewels'): Promise<{ url: string; publicId: string }> {
  try {
    const result = await cloudinary.uploader.upload(fileBufferOrBase64, {
      folder: folder,
      resource_type: 'image',
    });
    
    return {
      url: result.secure_url,
      publicId: result.public_id
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('Failed to upload image to Cloudinary');
  }
}

/**
 * Deletes an image from Cloudinary using its public ID.
 * @param publicId The Cloudinary public ID of the asset
 */
export async function deleteImage(publicId: string): Promise<void> {
  if (!publicId) return;
  
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error(`Cloudinary delete error for ${publicId}:`, error);
    // Don't throw, just log. This is often an emergency rollback or cleanup task.
  }
}
