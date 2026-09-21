import { PickupQRPayload } from '../types';
import { firestoreService } from './firebase/firestoreService';

export interface QRValidationResult {
  isValid: boolean;
  message: string;
  handoverId?: string;
  donationId?: string;
  donorMessage?: string;
  volunteerMessage?: string;
  ngoMessage?: string;
}

export const qrService = {
  /**
   * Generate standardized JSON payload for pickup QR code
   */
  generatePickupPayload: (
    allocationId: string,
    volunteerId: string,
    donorId: string,
    token: string,
    expiresAt: string,
    issuedAt: string = new Date().toISOString()
  ): string => {
    const payload: PickupQRPayload = {
      type: 'FOODLOOP_PICKUP',
      version: 1,
      allocationId,
      volunteerId,
      donorId,
      token,
      issuedAt,
      expiresAt,
    };
    return JSON.stringify(payload);
  },

  /**
   * Safely parse scanned QR string into standard PickupQRPayload
   */
  parsePickupQR: (scannedData: string): { success: boolean; payload?: PickupQRPayload; error?: string } => {
    if (!scannedData || typeof scannedData !== 'string') {
      return {
        success: false,
        error: 'Invalid QR format. Please scan the QR code displayed by the assigned volunteer.',
      };
    }

    const raw = scannedData.trim();
    try {
      let parsed: any;
      if (raw.startsWith('{')) {
        parsed = JSON.parse(raw);
      } else {
        return {
          success: false,
          error: 'Invalid QR format. Please scan the QR code displayed by the assigned volunteer.',
        };
      }

      if (
        parsed?.type !== 'FOODLOOP_PICKUP' ||
        !parsed?.token ||
        !parsed?.allocationId
      ) {
        return {
          success: false,
          error: 'Invalid QR format. Please scan the QR code displayed by the assigned volunteer.',
        };
      }

      const payload: PickupQRPayload = {
        type: 'FOODLOOP_PICKUP',
        version: parsed.version || 1,
        allocationId: parsed.allocationId,
        volunteerId: parsed.volunteerId || '',
        donorId: parsed.donorId || '',
        token: parsed.token,
        issuedAt: parsed.issuedAt || new Date().toISOString(),
        expiresAt: parsed.expiresAt || new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      };

      return { success: true, payload };
    } catch {
      return {
        success: false,
        error: 'Invalid QR format. Please scan the QR code displayed by the assigned volunteer.',
      };
    }
  },

  /**
   * Parse scanned QR code and process Atomic Firestore Handover Transaction
   */
  processPickupHandover: async (
    scannedData: string,
    scannedByDonorId: string
  ): Promise<QRValidationResult> => {
    const parseResult = qrService.parsePickupQR(scannedData);
    if (!parseResult.success || !parseResult.payload) {
      return {
        isValid: false,
        message: parseResult.error || 'Invalid QR format. Please scan the QR code displayed by the assigned volunteer.',
      };
    }

    const res = await firestoreService.validateAndCompleteHandover(
      parseResult.payload,
      scannedByDonorId
    );

    return {
      isValid: res.success,
      message: res.message,
      handoverId: res.handoverId,
      donationId: res.donationId,
      donorMessage: res.donorMessage,
      volunteerMessage: res.volunteerMessage,
      ngoMessage: res.ngoMessage,
    };
  },

  /**
   * Compatibility alias method for legacy callers
   */
  validateQRString: (data: string, expectedId?: string): { isValid: boolean; payload?: any; error?: string } => {
    const parsed = qrService.parsePickupQR(data);
    if (parsed.success) {
      return { isValid: true, payload: parsed.payload };
    }
    return { isValid: false, error: parsed.error || 'Invalid QR code' };
  },
};
