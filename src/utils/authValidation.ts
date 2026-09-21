export interface PasswordValidationResult {
  isValid: boolean;
  hasMinLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
}

export const authValidation = {
  /**
   * Normalize email address: trim whitespace & convert to lowercase.
   */
  normalizeEmail(email: string): string {
    return email ? email.trim().toLowerCase() : '';
  },

  /**
   * Validate email format using standard regex.
   */
  validateEmail(email: string): boolean {
    const normalized = this.normalizeEmail(email);
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(normalized);
  },

  /**
   * Validate password against security rules:
   * - At least 8 characters
   * - At least one uppercase letter
   * - At least one lowercase letter
   * - At least one number
   */
  validatePassword(password: string): PasswordValidationResult {
    const p = password || '';
    const hasMinLength = p.length >= 8;
    const hasUppercase = /[A-Z]/.test(p);
    const hasLowercase = /[a-z]/.test(p);
    const hasNumber = /[0-9]/.test(p);

    const isValid = hasMinLength && hasUppercase && hasLowercase && hasNumber;

    return {
      isValid,
      hasMinLength,
      hasUppercase,
      hasLowercase,
      hasNumber,
    };
  },

  /**
   * Map raw Firebase error codes to human-friendly, secure user messages.
   */
  getFirebaseErrorMessage(error: any): string {
    if (!error) return 'An unexpected error occurred. Please try again.';

    const code = error?.code || (typeof error === 'string' ? error : '');

    switch (code) {
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Email or password is incorrect.';
      case 'auth/email-already-in-use':
        return 'This email address is already registered. Please sign in instead.';
      case 'auth/weak-password':
        return 'Password is too weak. It must contain at least 8 characters, an uppercase letter, a lowercase letter, and a number.';
      case 'auth/user-disabled':
        return 'This account has been disabled. Please contact support.';
      case 'auth/too-many-requests':
        return 'Too many login attempts. Please wait a moment and try again.';
      case 'auth/network-request-failed':
        return 'Unable to connect to the server. Please check your internet connection and try again.';
      case 'auth/requires-recent-login':
        return 'For security reasons, please sign out and sign in again before performing this action.';
      default:
        // Use clean message if available, avoiding raw technical tracebacks
        if (error.message && !error.message.includes('Firebase:')) {
          return error.message;
        }
        return 'Authentication failed. Please verify your credentials and try again.';
    }
  },
};
