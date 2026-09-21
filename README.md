# ResQMeal 🍲
> *"No Meal Wasted. No One Hungry."*

ResQMeal is a production-ready, AI-powered React Native Expo application designed to rescue surplus food from restaurants, hotels, supermarkets, wedding halls, and households, and route it to NGOs and shelters.

---

## 🌟 Key Features

- 📷 **Gemini AI Food Vision Scanner**: Analyzes food images in real-time to compute freshness score (0-100), estimated servings, recommended expiry window, and allergen alerts.
- 🏬 **Food Donor Module**: Create surplus listings, track live driver dispatches, audit carbon impact, and download tax-exempt receipts.
- 🤝 **NGO & Shelter Module**: Live feed of nearby surplus food, one-tap claim workflow, emergency dispatch issuing, and volunteer driver assignment.
- 🚚 **Volunteer Rescue Module**: Available pickup feed, turn-by-turn simulated GPS navigation, recipient signature, and QR code handover verification.
- 🛡️ **System Admin Module**: NGO verification queue, user directory role management, geospatial surplus heatmaps, and waste reduction analytics.
- 📱 **QR Code Verification**: Cryptographic QR generator & scanner for physical food handover verification.
- 🌓 **Dynamic Dark Mode**: Material design dark mode color tokens with glassmorphism UI overlays.

---

## 🚀 Architecture & Tech Stack

- **Framework**: React Native (Expo SDK 57) + TypeScript Strict Mode
- **Architecture**: Clean Architecture + MVVM + Context API State Layer
- **Navigation**: React Navigation 7 (Native Stack + Bottom Tabs)
- **AI Engine**: Google Gemini Vision API (`gemini-1.5-flash`)
- **Backend & Auth**: Firebase v11+ Authentication, Cloud Firestore & Storage (with built-in offline persistence)

---

## 🔧 Installation & Setup

1. **Clone & Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Configuration**:
   Copy `.env.example` to `.env` and fill in your Gemini and Firebase API keys:
   ```bash
   cp .env.example .env
   ```

3. **Start Development Server**:
   ```bash
   npm start
   ```
   - Press `a` to run on Android Emulator.
   - Press `i` to run on iOS Simulator.
   - Press `w` to run on Web Browser.

---

## 📦 Build & Production Deployment

### Android APK / AAB Build:
```bash
npx eas-cli build --platform android --profile production
```

### iOS App Store Build:
```bash
npx eas-cli build --platform ios --profile production
```

---

## 📜 License
MIT License. Developed for ResQMeal Initiative.
