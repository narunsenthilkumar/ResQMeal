import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { HeaderThemeToggle } from '../components/common/HeaderThemeToggle';

// Auth Screens
import { SplashScreen } from '../screens/auth/SplashScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { DonorRegistrationScreen } from '../screens/auth/DonorRegistrationScreen';
import { NGORegistrationScreen } from '../screens/auth/NGORegistrationScreen';
import { VolunteerRegistrationScreen } from '../screens/auth/VolunteerRegistrationScreen';
import { AdminLoginScreen } from '../screens/auth/AdminLoginScreen';
import { AdminRegistrationScreen } from '../screens/auth/AdminRegistrationScreen';
import { VerificationIntroScreen, VerificationPendingScreen, ApprovalConfirmedScreen } from '../screens/auth/VerificationFlowScreens';

// Donor Screens
import { DonorDashboardScreen } from '../screens/donor/DonorDashboardScreen';
import { DonateFoodScreen, DonationTrackingScreen, DonationHistoryScreen } from '../screens/donor/DonorFlowScreens';
import { AIFoodScannerScreen } from '../screens/donor/AIFoodScannerScreen';
import { FoodAnalysisResultScreen } from '../screens/donor/FoodAnalysisResultScreen';
import { DonationDetailsScreen } from '../screens/donor/DonationDetailsScreen';
import { FoodRescueScoreScreen } from '../screens/donor/FoodRescueScoreScreen';

// NGO Screens
import { NGODashboardScreen } from '../screens/ngo/NGODashboardScreen';
import { IncomingDonationsScreen } from '../screens/ngo/IncomingDonationsScreen';
import { AssignVolunteerScreen } from '../screens/ngo/AssignVolunteerScreen';
import { NGOHistoryScreen } from '../screens/ngo/NGOHistoryScreen';

// Volunteer Screens
import { VolunteerDashboardScreen } from '../screens/volunteer/VolunteerDashboardScreen';
import { AvailablePickupsScreen } from '../screens/volunteer/AvailablePickupsScreen';
import { PickupDetailsScreen } from '../screens/volunteer/PickupDetailsScreen';
import { NavigationScreen } from '../screens/volunteer/NavigationScreen';
import { DeliveryConfirmationScreen } from '../screens/volunteer/DeliveryConfirmationScreen';

// Admin Screens
import { AdminDashboardScreen } from '../screens/admin/AdminFlowScreens';
import { UserManagementScreen } from '../screens/admin/UserManagementScreen';
import { NGOVerificationScreen } from '../screens/admin/NGOVerificationScreen';
import { DonationAnalyticsScreen } from '../screens/admin/DonationAnalyticsScreen';
import { HeatmapScreen } from '../screens/admin/HeatmapScreen';
import { AdminOperationsScreen } from '../screens/admin/AdminOperationsScreen';
import { DonorAnalyticsScreen } from '../screens/donor/DonorAnalyticsScreen';
import { NGOAnalyticsScreen } from '../screens/ngo/NGOAnalyticsScreen';
import { VolunteerAnalyticsScreen } from '../screens/volunteer/VolunteerAnalyticsScreen';

// Common / Impact Screens
import { LeaderboardScreen, AchievementsScreen, ImpactReportSummaryScreen, UserProfileScreen, SettingsScreen } from '../screens/impact/ImpactAndProfileScreens';
import { QRScannerScreen } from '../screens/common/QRScannerScreen';
import { CertificatesScreen } from '../screens/common/CertificatesScreen';
import { HelpCenterScreen } from '../screens/common/HelpCenterScreen';
import { PrivacyPolicyScreen, TermsScreen, AboutScreen } from '../screens/common/LegalScreens';
import { DonorVolunteerChatScreen } from '../screens/chat/DonorVolunteerChatScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TabBarIcon = ({ label, color }: { label: string; color: string }) => (
  <Text style={{ color, fontSize: 16, fontWeight: '700' }}>{label}</Text>
);

// NGO Tab Navigator
function NGOTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.surfaceContainerLow },
        headerTintColor: colors.onSurface,
        headerTitleStyle: { fontWeight: '700' },
        headerRight: () => <HeaderThemeToggle />,
        tabBarStyle: { backgroundColor: colors.surfaceContainer, borderTopColor: colors.outlineVariant },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
      }}
    >
      <Tab.Screen name="NGO Home" component={NGODashboardScreen} options={{ title: 'NGO Dashboard', tabBarIcon: ({ color }) => <TabBarIcon label="🏠" color={color} /> }} />
      <Tab.Screen name="Incoming" component={IncomingDonationsScreen} options={{ title: 'Incoming Surplus', tabBarIcon: ({ color }) => <TabBarIcon label="🍲" color={color} /> }} />
      <Tab.Screen name="NGO Analytics" component={NGOAnalyticsScreen} options={{ title: 'Impact Analytics', tabBarIcon: ({ color }) => <TabBarIcon label="📊" color={color} /> }} />
      <Tab.Screen name="Leaderboard" component={LeaderboardScreen} options={{ title: 'Leaderboard', tabBarIcon: ({ color }) => <TabBarIcon label="🏆" color={color} /> }} />
      <Tab.Screen name="Profile" component={UserProfileScreen} options={{ title: 'NGO Profile', tabBarIcon: ({ color }) => <TabBarIcon label="👤" color={color} /> }} />
    </Tab.Navigator>
  );
}

// Donor Tab Navigator
function DonorTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.surfaceContainerLow },
        headerTintColor: colors.onSurface,
        headerTitleStyle: { fontWeight: '700' },
        headerRight: () => <HeaderThemeToggle />,
        tabBarStyle: { backgroundColor: colors.surfaceContainer, borderTopColor: colors.outlineVariant },
        tabBarActiveTintColor: colors.secondary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
      }}
    >
      <Tab.Screen name="Donor Home" component={DonorDashboardScreen} options={{ title: 'Donor Dashboard', tabBarIcon: ({ color }) => <TabBarIcon label="🏪" color={color} /> }} />
      <Tab.Screen name="AI Scanner" component={AIFoodScannerScreen} options={{ title: 'AI Food Scanner', tabBarIcon: ({ color }) => <TabBarIcon label="📷" color={color} /> }} />
      <Tab.Screen name="Donor Analytics" component={DonorAnalyticsScreen} options={{ title: 'Donor Analytics', tabBarIcon: ({ color }) => <TabBarIcon label="⚡" color={color} /> }} />
      <Tab.Screen name="Rescue Score" component={FoodRescueScoreScreen} options={{ title: 'Rescue Score', tabBarIcon: ({ color }) => <TabBarIcon label="🏆" color={color} /> }} />
      <Tab.Screen name="History" component={DonationHistoryScreen} options={{ title: 'Donation History', tabBarIcon: ({ color }) => <TabBarIcon label="📜" color={color} /> }} />
      <Tab.Screen name="Profile" component={UserProfileScreen} options={{ title: 'Donor Profile', tabBarIcon: ({ color }) => <TabBarIcon label="👤" color={color} /> }} />
    </Tab.Navigator>
  );
}

// Volunteer Tab Navigator
function VolunteerTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.surfaceContainerLow },
        headerTintColor: colors.onSurface,
        headerTitleStyle: { fontWeight: '700' },
        headerRight: () => <HeaderThemeToggle />,
        tabBarStyle: { backgroundColor: colors.surfaceContainer, borderTopColor: colors.outlineVariant },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
      }}
    >
      <Tab.Screen name="Rescue Missions" component={VolunteerDashboardScreen} options={{ title: 'Volunteer Dashboard', tabBarIcon: ({ color }) => <TabBarIcon label="🚚" color={color} /> }} />
      <Tab.Screen name="Available" component={AvailablePickupsScreen} options={{ title: 'Available Pickups', tabBarIcon: ({ color }) => <TabBarIcon label="📍" color={color} /> }} />
      <Tab.Screen name="Driver Analytics" component={VolunteerAnalyticsScreen} options={{ title: 'Driver Analytics', tabBarIcon: ({ color }) => <TabBarIcon label="📊" color={color} /> }} />
      <Tab.Screen name="Badges" component={AchievementsScreen} options={{ title: 'Badges & Achievements', tabBarIcon: ({ color }) => <TabBarIcon label="🎖️" color={color} /> }} />
      <Tab.Screen name="Profile" component={UserProfileScreen} options={{ title: 'Volunteer Profile', tabBarIcon: ({ color }) => <TabBarIcon label="👤" color={color} /> }} />
    </Tab.Navigator>
  );
}

// Admin Tab Navigator
function AdminTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.surfaceContainerHigh },
        headerTintColor: colors.onSurface,
        headerTitleStyle: { fontWeight: '700' },
        headerRight: () => <HeaderThemeToggle />,
        tabBarStyle: { backgroundColor: colors.surfaceContainerHigh, borderTopColor: colors.outline },
        tabBarActiveTintColor: colors.secondary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
      }}
    >
      <Tab.Screen name="Operations Center" component={AdminOperationsScreen} options={{ title: 'Operations Center', tabBarIcon: ({ color }) => <TabBarIcon label="📡" color={color} /> }} />
      <Tab.Screen name="Overview" component={AdminDashboardScreen} options={{ title: 'Admin Overview', tabBarIcon: ({ color }) => <TabBarIcon label="🛡️" color={color} /> }} />
      <Tab.Screen name="Audits" component={NGOVerificationScreen} options={{ title: 'NGO Audits', tabBarIcon: ({ color }) => <TabBarIcon label="📋" color={color} /> }} />
      <Tab.Screen name="Users" component={UserManagementScreen} options={{ title: 'User Management', tabBarIcon: ({ color }) => <TabBarIcon label="👥" color={color} /> }} />
      <Tab.Screen name="Analytics" component={DonationAnalyticsScreen} options={{ title: 'Waste Analytics', tabBarIcon: ({ color }) => <TabBarIcon label="📊" color={color} /> }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Admin Settings', tabBarIcon: ({ color }) => <TabBarIcon label="⚙️" color={color} /> }} />
    </Tab.Navigator>
  );
}


export const AppNavigator = () => {
  const { colors } = useTheme();

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerStyle: { backgroundColor: colors.surfaceContainerLow },
          headerTintColor: colors.onSurface,
          headerTitleStyle: { fontWeight: '700' },
          headerRight: () => <HeaderThemeToggle />,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {/* Auth Stack */}
        <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Sign In' }} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ title: 'Reset Password' }} />
        <Stack.Screen name="AdminLogin" component={AdminLoginScreen} options={{ title: 'Admin Login' }} />
        <Stack.Screen name="AdminRegistration" component={AdminRegistrationScreen} options={{ title: 'Admin Authorization' }} />
        <Stack.Screen name="DonorRegistration" component={DonorRegistrationScreen} options={{ title: 'Donor Onboarding' }} />
        <Stack.Screen name="NGORegistration" component={NGORegistrationScreen} options={{ title: 'NGO Registration' }} />
        <Stack.Screen name="VolunteerRegistration" component={VolunteerRegistrationScreen} options={{ title: 'Volunteer Onboarding' }} />
        <Stack.Screen name="VerificationIntro" component={VerificationIntroScreen} options={{ title: 'Verification Guidelines' }} />
        <Stack.Screen name="VerificationPending" component={VerificationPendingScreen} options={{ title: 'Audit Pending' }} />
        <Stack.Screen name="ApprovalConfirmed" component={ApprovalConfirmedScreen} options={{ title: 'NGO Approved' }} />

        {/* Dynamic Role Tab Flows */}
        <Stack.Screen name="DonorTabs" component={DonorTabs} options={{ headerShown: false }} />
        <Stack.Screen name="NGOTabs" component={NGOTabs} options={{ headerShown: false }} />
        <Stack.Screen name="VolunteerTabs" component={VolunteerTabs} options={{ headerShown: false }} />
        <Stack.Screen name="AdminTabs" component={AdminTabs} options={{ headerShown: false }} />

        {/* Donor Module Screens */}
        <Stack.Screen name="DonateFood" component={DonateFoodScreen} options={{ title: 'Create Food Surplus Listing' }} />
        <Stack.Screen name="AIFoodScanner" component={AIFoodScannerScreen} options={{ title: 'Gemini AI Food Scanner' }} />
        <Stack.Screen name="FoodAnalysisResult" component={FoodAnalysisResultScreen} options={{ title: 'AI Food Safety Score' }} />
        <Stack.Screen name="DonationDetails" component={DonationDetailsScreen} options={{ title: 'Donation Batch Details' }} />
        <Stack.Screen name="DonationTracking" component={DonationTrackingScreen} options={{ title: 'Live Dispatch Tracking' }} />
        <Stack.Screen name="DonationHistory" component={DonationHistoryScreen} options={{ title: 'Donation Audit History' }} />
        <Stack.Screen name="FoodRescueScore" component={FoodRescueScoreScreen} options={{ title: 'Food Rescue Score' }} />

        {/* NGO Module Screens */}
        <Stack.Screen name="IncomingDonations" component={IncomingDonationsScreen} options={{ title: 'Incoming Surplus Feed' }} />
        <Stack.Screen name="AssignVolunteer" component={AssignVolunteerScreen} options={{ title: 'Assign Rescue Driver' }} />
        <Stack.Screen name="NGOHistory" component={NGOHistoryScreen} options={{ title: 'Distribution History' }} />

        {/* Volunteer Module Screens */}
        <Stack.Screen name="AvailablePickups" component={AvailablePickupsScreen} options={{ title: 'Available Rescue Missions' }} />
        <Stack.Screen name="PickupDetails" component={PickupDetailsScreen} options={{ title: 'Pickup Instructions' }} />
        <Stack.Screen name="NavigationScreen" component={NavigationScreen} options={{ title: 'GPS Turn-By-Turn' }} />
        <Stack.Screen name="DeliveryConfirmation" component={DeliveryConfirmationScreen} options={{ title: 'Delivery Handover' }} />

        {/* Admin Module Screens */}
        <Stack.Screen name="AdminOperations" component={AdminOperationsScreen} options={{ title: 'Admin Operations Center' }} />
        <Stack.Screen name="UserManagement" component={UserManagementScreen} options={{ title: 'User Directory' }} />
        <Stack.Screen name="NGOVerification" component={NGOVerificationScreen} options={{ title: 'NGO Verification Queue' }} />
        <Stack.Screen name="DonationAnalytics" component={DonationAnalyticsScreen} options={{ title: 'Waste Reduction Analytics' }} />
        <Stack.Screen name="Heatmap" component={HeatmapScreen} options={{ title: 'Surplus Heatmap' }} />
        <Stack.Screen name="DonorAnalytics" component={DonorAnalyticsScreen} options={{ title: 'Donor Analytics' }} />
        <Stack.Screen name="NGOAnalytics" component={NGOAnalyticsScreen} options={{ title: 'NGO Impact Analytics' }} />
        <Stack.Screen name="VolunteerAnalytics" component={VolunteerAnalyticsScreen} options={{ title: 'Volunteer Analytics' }} />


        {/* Common Modals & Shared Pages */}
        <Stack.Screen name="DonorVolunteerChat" component={DonorVolunteerChatScreen} options={{ title: 'Dispatch Mission Chat' }} />
        <Stack.Screen name="QRScanner" component={QRScannerScreen} options={{ title: 'QR Token Scanner' }} />
        <Stack.Screen name="Certificates" component={CertificatesScreen} options={{ title: 'Tax Exemption Certificate' }} />
        <Stack.Screen name="HelpCenter" component={HelpCenterScreen} options={{ title: 'Help & FAQ' }} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} options={{ title: 'Privacy Policy' }} />
        <Stack.Screen name="Terms" component={TermsScreen} options={{ title: 'Terms & Conditions' }} />
        <Stack.Screen name="About" component={AboutScreen} options={{ title: 'About ResQMeal' }} />
        <Stack.Screen name="Leaderboard" component={LeaderboardScreen} options={{ title: 'Leaderboard' }} />
        <Stack.Screen name="Achievements" component={AchievementsScreen} options={{ title: 'Badges & Achievements' }} />
        <Stack.Screen name="ImpactReportSummary" component={ImpactReportSummaryScreen} options={{ title: 'Impact Summary' }} />
        <Stack.Screen name="UserProfile" component={UserProfileScreen} options={{ title: 'User Profile' }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
