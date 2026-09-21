import { uploadImageToImgBB } from '../imageUploadService';

export type StorageFolder =
  | 'profile-images'
  | 'food-images'
  | 'ngo-certificates'
  | 'business-licenses'
  | 'delivery-proof'
  | 'certificates';

export const storageService = {
  // Upload URI to ImgBB (Firebase Storage replaced to keep project on Spark free plan)
  uploadImage: async (uri: string, folder: StorageFolder, id: string): Promise<string> => {
    try {
      if (!uri) throw new Error('Image URI is empty');
      
      // If web URL, return directly
      if (uri.startsWith('http://') || uri.startsWith('https://')) return uri;

      return await uploadImageToImgBB(uri);
    } catch (err: any) {
      console.warn(`ImgBB upload warning (${folder}):`, err?.message || err);
      return uri;
    }
  },

  // Specialized helpers
  uploadProfileImage: (uri: string, userId: string): Promise<string> =>
    storageService.uploadImage(uri, 'profile-images', userId),

  uploadFoodImage: (uri: string, donationId: string): Promise<string> =>
    storageService.uploadImage(uri, 'food-images', donationId),

  uploadNGOCertificate: (uri: string, ngoId: string): Promise<string> =>
    storageService.uploadImage(uri, 'ngo-certificates', ngoId),

  uploadBusinessLicense: (uri: string, donorId: string): Promise<string> =>
    storageService.uploadImage(uri, 'business-licenses', donorId),

  uploadDeliveryProof: (uri: string, deliveryId: string): Promise<string> =>
    storageService.uploadImage(uri, 'delivery-proof', deliveryId),

  uploadTaxCertificate: (uri: string, userId: string): Promise<string> =>
    storageService.uploadImage(uri, 'certificates', userId),
};
