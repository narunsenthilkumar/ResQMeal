import { uploadImageToImgBB as uploadToImgBB } from '../imageUploadService';

/**
 * Service wrapper for uploading images to ImgBB.
 * Reuses the existing uploadImageToImgBB function to avoid code duplication.
 *
 * @param imageUri - Local URI, base64, or blob URL of the image to upload.
 * @returns Promise<string> - Public HTTPS URL of the uploaded image on ImgBB.
 */
export const uploadImageToImgBB = async (imageUri: string): Promise<string> => {
  if (!imageUri) {
    throw new Error('Image URI is required for upload.');
  }
  return await uploadToImgBB(imageUri);
};
