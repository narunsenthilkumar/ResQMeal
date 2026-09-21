import { useState } from 'react';
import { AIFoodAnalysisResult } from '../types';
import { analyzeFoodImageWithGemini } from '../services/geminiService';
import { uploadImageToImgBB } from '../services/imageUploadService';
import { firestoreService } from '../services/firebase/firestoreService';

export function useAIFoodScanner() {
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<AIFoodAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const scanFoodImage = async (imageUri: string, base64Data?: string) => {
    setIsScanning(true);
    setError(null);
    try {
      // 1. Analyze with Gemini AI Vision
      const result = await analyzeFoodImageWithGemini(imageUri, base64Data);
      setAnalysisResult(result);

      // 2. Upload image to ImgBB hosting
      const scanId = `scan-${Date.now()}`;
      let imageUrl: string | undefined;
      try {
        imageUrl = await uploadImageToImgBB(imageUri);
      } catch (uploadErr) {
        console.warn('ImgBB upload during food scan fallback:', uploadErr);
        imageUrl = imageUri;
      }

      // 3. Save analysis document in Cloud Firestore
      await firestoreService.saveFoodAnalysis(scanId, {
        ...result,
        imageUrl,
      });

      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to complete AI food safety scan');
      return null;
    } finally {
      setIsScanning(false);
    }
  };

  const resetScan = () => {
    setAnalysisResult(null);
    setError(null);
  };

  return {
    isScanning,
    analysisResult,
    error,
    scanFoodImage,
    resetScan,
  };
}
