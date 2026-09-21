import { Platform } from 'react-native';
// expo-file-system v57 moved readAsStringAsync to the legacy sub-path.
// Import from 'expo-file-system/legacy' to keep using the old API.
import * as FileSystem from 'expo-file-system/legacy';

const FALLBACK_IMGBB_KEY = '764a6bf50934a1429c664e68fb877878';

interface ImgBBResponse {
  success: boolean;
  data?: {
    id: string;
    title: string;
    url: string;
    display_url: string;
    delete_url: string;
    image: {
      url: string;
      filename: string;
      mime: string;
      extension: string;
    };
    thumb: {
      url: string;
    };
    medium?: {
      url: string;
    };
  };
  error?: {
    message: string;
  };
}

/**
 * Central function to upload an image URI to ImgBB hosting.
 * Supports Web (Blob fetching) and Native Mobile (Base64 encoding).
 * Returns the permanent hosted image URL.
 */
export const uploadImageToImgBB = async (imageUri: string): Promise<string> => {
  try {
    if (!imageUri) {
      throw new Error('Image URI is required for upload.');
    }

    // If image is already a web URL, return as is
    if (imageUri.startsWith('http://') || imageUri.startsWith('https://')) {
      return imageUri;
    }

    const apiKey = process.env.EXPO_PUBLIC_IMGBB_API_KEY || FALLBACK_IMGBB_KEY;

    if (!apiKey) {
      throw new Error('ImgBB API key is missing. Ensure EXPO_PUBLIC_IMGBB_API_KEY is defined in .env.');
    }

    const formData = new FormData();
    formData.append('key', apiKey);

    if (Platform.OS === 'web' || imageUri.startsWith('blob:') || imageUri.startsWith('data:')) {
      // On Web browsers, fetch image blob and append Blob object directly to FormData
      const blobResp = await fetch(imageUri);
      const blob = await blobResp.blob();
      formData.append('image', blob);
    } else {
      // On Native Mobile (iOS/Android), convert to base64 to avoid FormData upload issues
      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      formData.append('image', base64);
    }

    const response = await fetch('https://api.imgbb.com/1/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`ImgBB HTTP Error ${response.status}: ${errText || 'Upload failed'}`);
    }

    const result: ImgBBResponse = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.error?.message || 'ImgBB upload failed without specific error.');
    }

    // Return the high quality display URL or main URL
    return result.data.display_url || result.data.url;
  } catch (err: any) {
    console.error('[ImgBB Upload Error]:', err?.message || err);
    throw new Error(err?.message || 'Failed to upload image to ImgBB.');
  }
};
