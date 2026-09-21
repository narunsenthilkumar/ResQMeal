import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Image, ActivityIndicator } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { ImagePickerButton } from '../../components/common/ImagePickerButton';
import { useTheme } from '../../context/ThemeContext';
import { useDonations } from '../../context/DonationContext';
import { useAuth } from '../../context/AuthContext';
import { ImagePickerModal } from '../../components/modals/ImagePickerModal';
import { VolunteerChatModal } from '../../components/modals/VolunteerChatModal';
import { ConfirmDialogModal } from '../../components/modals/ConfirmDialogModal';
import { Camera, MapPin, Phone, MessageSquare, QrCode, XCircle, Search, Filter, Sparkles, Check, AlertCircle } from 'lucide-react-native';
import { analyzeFoodDescription } from '../../services/ai/nlpService';
import { locationService } from '../../services/location/locationService';
import { chatService } from '../../services/chat/chatService';
import { FoodNLPResult, ActiveMissionLocation } from '../../types';
import { GpsAccuracyBadge } from '../../components/common/GpsAccuracyBadge';

export const DonateFoodScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { createDonation } = useDonations();

  // Existing Form State
  const [title, setTitle] = useState('');
  const [quantity, setQuantity] = useState('');
  const [expiry, setExpiry] = useState('8');
  const [notes, setNotes] = useState('');
  const [location, setLocation] = useState('742 Evergreen Terrace, Downtown');
  const [donorLat, setDonorLat] = useState<number>(37.7749);
  const [donorLng, setDonorLng] = useState<number>(-122.4194);
  const [gpsAccuracyCat, setGpsAccuracyCat] = useState<string | null>(null);
  const [measuredAccuracy, setMeasuredAccuracy] = useState<number | null>(null);
  const [isPreciseLoc, setIsPreciseLoc] = useState<boolean>(true);
  const [locServicesEnabled, setLocServicesEnabled] = useState<boolean>(true);
  const [sampleNumProgress, setSampleNumProgress] = useState<number>(0);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // NLP AI State
  const [nlpInput, setNlpInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [nlpResult, setNlpResult] = useState<FoodNLPResult | null>(null);
  const [nlpError, setNlpError] = useState<string | null>(null);
  const [appliedAi, setAppliedAi] = useState(false);

  const handleAnalyzeWithAI = async () => {
    if (!nlpInput.trim()) {
      setNlpError('Please describe the food before analyzing.');
      return;
    }
    setNlpError(null);
    setIsAnalyzing(true);
    try {
      const result = await analyzeFoodDescription(nlpInput);
      setNlpResult(result);
    } catch (err: any) {
      setNlpError(err.message || 'AI analysis is temporarily unavailable. You can enter the donation details manually.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplyAIDetails = () => {
    if (!nlpResult) return;

    // 1. Food Name / Title
    if (nlpResult.foodName) {
      setTitle(nlpResult.foodName);
    }

    // 2. Quantity & Unit preserving original units safely
    if (nlpResult.quantity) {
      if (nlpResult.unit === 'kg') {
        setQuantity(nlpResult.quantity.toString());
      } else if (nlpResult.unit === 'grams' || nlpResult.unit === 'g') {
        setQuantity((nlpResult.quantity / 1000).toString());
      } else {
        setQuantity(nlpResult.quantity.toString());
      }
    }

    // 3. Expiry / Pickup Deadline relative hours calculation
    if (nlpResult.pickupDeadline) {
      if (nlpResult.pickupDeadline.includes(':')) {
        const [hr, min] = nlpResult.pickupDeadline.split(':').map((n) => parseInt(n, 10));
        const now = new Date();
        const deadlineDate = new Date();
        deadlineDate.setHours(hr, min, 0, 0);
        if (deadlineDate.getTime() < now.getTime()) {
          deadlineDate.setDate(deadlineDate.getDate() + 1);
        }
        const diffHrs = Math.max(1, Math.round((deadlineDate.getTime() - now.getTime()) / (3600 * 1000)));
        setExpiry(diffHrs.toString());
      }
    }

    // 4. Notes & Category
    const notesParts: string[] = [];
    if (nlpResult.dietType) notesParts.push(`Diet: ${nlpResult.dietType.replace('_', ' ')}`);
    if (nlpResult.condition) notesParts.push(`Condition: ${nlpResult.condition}`);
    if (nlpResult.unit && nlpResult.unit !== 'kg') notesParts.push(`Count: ${nlpResult.quantity || ''} ${nlpResult.unit}`);
    if (nlpResult.keywords && nlpResult.keywords.length > 0) notesParts.push(`Keywords: ${nlpResult.keywords.join(', ')}`);

    setNotes(notesParts.join(' • '));
    setAppliedAi(true);
  };

  // High Accuracy GPS Location Detection with Permission & Reverse Geocoding
  const handleDetectGps = async () => {
    setIsDetectingGps(true);
    setSampleNumProgress(1);
    try {
      const permState = await locationService.checkLocationServicesAndPrecise();
      setIsPreciseLoc(permState.isPrecise);
      setLocServicesEnabled(permState.servicesEnabled);

      if (!permState.servicesEnabled) {
        setGpsAccuracyCat('unavailable');
        setIsDetectingGps(false);
        return;
      }

      const coords = await locationService.getCurrentAccurateLocation((sampleNum, acc, cat) => {
        setSampleNumProgress(sampleNum);
        setMeasuredAccuracy(acc);
        setGpsAccuracyCat(cat);
      });

      if (coords && coords.latitude && coords.longitude) {
        setDonorLat(coords.latitude);
        setDonorLng(coords.longitude);
        setMeasuredAccuracy(coords.accuracy || null);
        setGpsAccuracyCat(coords.accuracyCategory || locationService.classifyAccuracy(coords.accuracy));
        setIsPreciseLoc(coords.isPrecise ?? true);

        // Reverse geocode ONLY when donor explicitly sets/requests pickup location
        const geoResult = await locationService.reverseGeocode(coords.latitude, coords.longitude);
        if (geoResult?.formattedAddress) {
          setLocation(geoResult.formattedAddress);
        }
      } else {
        setGpsAccuracyCat('unavailable');
      }
    } catch (err) {
      console.warn('GPS location error:', err);
      setGpsAccuracyCat('unavailable');
    } finally {
      setIsDetectingGps(false);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !quantity.trim()) return;
    setIsSubmitting(true);
    const parsedQty = parseFloat(quantity) || 25;
    const isKgUnit = !nlpResult?.unit || nlpResult?.unit === 'kg' || nlpResult?.unit === 'grams';
    const totalKg = isKgUnit ? parsedQty : Math.round(parsedQty * 0.4 * 10) / 10;

    const batch = await createDonation({
      donorId: user?.id || 'donor-1',
      donorName: user?.name || 'Metro Fresh Market',
      donorAddress: location,
      donorPhone: user?.phone || '+1 (555) 019-2834',
      donorLat,
      donorLng,
      title: title.trim(),
      imageUrl: imageUrl || null,
      foodName: title.trim(),
      description: notes || title.trim(),
      category: nlpResult?.foodCategory || 'prepared_meal',
      pickupAddress: location,
      pickupTime: 'Immediate',
      expiryTime: `${expiry} hours`,
      unit: nlpResult?.unit || 'kg',
      quantity: parsedQty,
      dietType: nlpResult?.dietType || 'unknown',
      condition: nlpResult?.condition || 'fresh',
      aiAssisted: appliedAi,
      aiExtractedFields: nlpResult || undefined,
      items: [
        {
          id: `item-${Date.now()}`,
          name: title.trim(),
          category: (nlpResult?.foodCategory as any) || 'prepared_meal',
          quantityKg: totalKg,
          estimatedServings: nlpResult?.estimatedMeals || Math.round(totalKg * 2.2),
          expiryWindowHours: parseInt(expiry) || 8,
          storageRequirement: 'refrigerated',
        },
      ],
      totalKg,
      totalServings: nlpResult?.estimatedMeals || Math.round(totalKg * 2.2),
      expiresAt: new Date(Date.now() + (parseInt(expiry) || 8) * 3600 * 1000).toISOString(),
    });
    setIsSubmitting(false);
    navigation.navigate('DonationTracking', { donationId: batch.id });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="glass">
        <Badge label="SURPLUS LISTING CREATOR" type="success" />
        <Text style={[styles.screenTitle, { color: colors.onSurface }]}>Create Surplus Listing</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Enter details manually or describe food naturally with AI</Text>
      </Card>

      {/* PHASE 1 — NATURAL LANGUAGE FOOD DONATION SECTION */}
      <Card variant="container" style={{ ...styles.form, borderColor: colors.primaryContainer, borderWidth: 1 }}>
        <View style={styles.rowBetween}>
          <Text style={[styles.fieldLabel, { color: colors.primary, fontSize: 16, fontWeight: '700' }]}>
            ✨ AI Food Description
          </Text>
          <Badge label="AI ASSISTED" type="ai" />
        </View>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant, marginVertical: 4 }]}>
          Describe your surplus food naturally in plain English or local food terms.
        </Text>

        <Input
          label=""
          placeholder={`Example:\n"I have 40 packets of fresh biryani from today's wedding event. Please collect before 8 PM."`}
          value={nlpInput}
          onChangeText={(text) => {
            setNlpInput(text);
            if (nlpError) setNlpError(null);
          }}
          multiline
          containerStyle={{ marginTop: 4 }}
        />

        {nlpError && (
          <View style={[styles.errorBanner, { backgroundColor: colors.errorContainer }]}>
            <AlertCircle size={14} color={colors.onErrorContainer} />
            <Text style={[styles.errorText, { color: colors.onErrorContainer }]}>{nlpError}</Text>
          </View>
        )}

        <Button
          title={isAnalyzing ? '✨ Analyzing your food description...' : '✨ Analyze with AI'}
          variant="ai"
          onPress={handleAnalyzeWithAI}
          isLoading={isAnalyzing}
          disabled={isAnalyzing}
          style={{ marginTop: 8 }}
        />

        {/* AI ANALYSIS PREVIEW DISPLAY */}
        {nlpResult && (
          <View style={[styles.aiPreviewBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.aiPreviewHeader, { color: colors.onSurface }]}>✨ AI ANALYSIS RESULT</Text>
              {nlpResult.urgency && (
                <Badge
                  label={
                    nlpResult.urgency === 'high'
                      ? '🔴 HIGH URGENCY'
                      : nlpResult.urgency === 'medium'
                      ? '🟠 MEDIUM URGENCY'
                      : '🟢 LOW URGENCY'
                  }
                  type={nlpResult.urgency === 'high' ? 'error' : nlpResult.urgency === 'medium' ? 'warning' : 'success'}
                />
              )}
            </View>

            <View style={styles.nlpGrid}>
              <View style={styles.nlpGridItem}>
                <Text style={[styles.nlpLabel, { color: colors.onSurfaceVariant }]}>Food Name</Text>
                <Text style={[styles.nlpVal, { color: colors.onSurface }]}>{nlpResult.foodName || 'Not specified'}</Text>
              </View>

              <View style={styles.nlpGridItem}>
                <Text style={[styles.nlpLabel, { color: colors.onSurfaceVariant }]}>Category</Text>
                <Text style={[styles.nlpVal, { color: colors.onSurface }]}>
                  {nlpResult.foodCategory ? nlpResult.foodCategory.replace('_', ' ').toUpperCase() : 'Not specified'}
                </Text>
              </View>

              <View style={styles.nlpGridItem}>
                <Text style={[styles.nlpLabel, { color: colors.onSurfaceVariant }]}>Quantity & Unit</Text>
                <Text style={[styles.nlpVal, { color: colors.onSurface }]}>
                  {nlpResult.quantity ? `${nlpResult.quantity} ${nlpResult.unit || ''}` : 'Not specified'}
                </Text>
              </View>

              <View style={styles.nlpGridItem}>
                <Text style={[styles.nlpLabel, { color: colors.onSurfaceVariant }]}>Estimated Meals</Text>
                <Text style={[styles.nlpVal, { color: colors.onSurface }]}>{nlpResult.estimatedMeals || 'Not specified'}</Text>
              </View>

              <View style={styles.nlpGridItem}>
                <Text style={[styles.nlpLabel, { color: colors.onSurfaceVariant }]}>Diet Type</Text>
                <Text style={[styles.nlpVal, { color: colors.onSurface }]}>
                  {nlpResult.dietType ? nlpResult.dietType.replace('_', ' ') : 'Unknown'}
                </Text>
              </View>

              <View style={styles.nlpGridItem}>
                <Text style={[styles.nlpLabel, { color: colors.onSurfaceVariant }]}>Condition</Text>
                <Text style={[styles.nlpVal, { color: colors.onSurface }]}>{nlpResult.condition || 'Not specified'}</Text>
              </View>

              <View style={styles.nlpGridItem}>
                <Text style={[styles.nlpLabel, { color: colors.onSurfaceVariant }]}>Pickup Deadline</Text>
                <Text style={[styles.nlpVal, { color: colors.onSurface }]}>{nlpResult.pickupDeadline || 'Not specified'}</Text>
              </View>
            </View>

            <View style={styles.aiActionRow}>
              <Button
                title={appliedAi ? '✓ Details Applied' : 'Use These Details'}
                variant={appliedAi ? 'secondary' : 'primary'}
                icon={appliedAi ? <Check size={14} color={colors.onSecondary} /> : undefined}
                onPress={handleApplyAIDetails}
                style={{ flex: 1 }}
              />
              <Button
                title="Clear"
                variant="outline"
                onPress={() => {
                  setNlpResult(null);
                  setAppliedAi(false);
                }}
                style={{ width: 80 }}
              />
            </View>
          </View>
        )}
      </Card>

      {/* EXISTING MANUAL FORM WITH HIGH ACCURACY GPS */}
      <Card variant="container" style={styles.form}>
        <Text style={[styles.fieldLabel, { color: colors.onSurface, marginBottom: 8 }]}>Manual Listing Details</Text>

        <Button
          title="📷 Run Gemini AI Vision Scanner First"
          variant="ai"
          onPress={() => navigation.navigate('AIFoodScanner')}
          style={{ marginBottom: 12 }}
        />

        <ImagePickerButton
          label="Food Photo 🍲"
          initialImageUrl={imageUrl}
          onImageUploaded={(url) => setImageUrl(url)}
          onUploadStateChange={(isUploading) => setIsUploadingImage(isUploading)}
        />

        <Input
          label="Food Description / Title 🍲"
          placeholder="e.g. Prepared Gourmet Meals & Salads"
          value={title}
          onChangeText={setTitle}
        />

        <Input
          label="Quantity ⚖️"
          placeholder="e.g. 40"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="numeric"
        />

        <Input
          label="Safe Expiry Window (Hours) ⏰"
          placeholder="e.g. 8 Hours"
          value={expiry}
          onChangeText={setExpiry}
          keyboardType="numeric"
        />

        <View style={styles.fieldHeaderRow}>
          <Text style={[styles.fieldLabel, { color: colors.onSurface }]}>Pickup Address & GPS 📍</Text>
          <TouchableOpacity style={styles.gpsBtn} onPress={handleDetectGps} disabled={isDetectingGps}>
            <MapPin size={14} color={colors.primary} />
            <Text style={[styles.gpsText, { color: colors.primary }]}>
              {isDetectingGps ? 'Improving GPS Accuracy...' : 'Detect GPS Location'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* GPS Accuracy Status Badge */}
        {(gpsAccuracyCat || isDetectingGps || !isPreciseLoc || !locServicesEnabled) && (
          <View style={{ marginVertical: 4 }}>
            <GpsAccuracyBadge
              accuracy={measuredAccuracy}
              accuracyCategory={gpsAccuracyCat as any}
              isAcquiring={isDetectingGps}
              isPrecise={isPreciseLoc}
              servicesEnabled={locServicesEnabled}
              sampleNumber={sampleNumProgress}
              onOpenSettings={() => locationService.openAppSettings()}
              onEnableLocation={() => locationService.openAppSettings()}
              onTryAgain={handleDetectGps}
            />
          </View>
        )}

        <Input label="" value={location} onChangeText={setLocation} multiline />

        <Input
          label="Storage Requirements & Allergen Notes 📋"
          placeholder="Refrigeration required. Contains dairy."
          value={notes}
          onChangeText={setNotes}
          multiline
        />

        <View style={styles.btnRow}>
          <Button
            title="Cancel"
            variant="outline"
            onPress={() => navigation.navigate('DonorTabs')}
            style={{ flex: 1 }}
          />
          <Button
            title="Publish Surplus Listing"
            variant="primary"
            onPress={handleSubmit}
            isLoading={isSubmitting}
            disabled={isSubmitting || isUploadingImage}
            style={{ flex: 2 }}
          />
        </View>
      </Card>

      <ImagePickerModal
        visible={showImagePicker}
        onClose={() => setShowImagePicker(false)}
        onSelectImage={(uri) => setImageUrl(uri)}
        title="Capture or Select Food Image"
      />
    </ScrollView>
  );
};

export const DonationTrackingScreen = ({ route, navigation }: any) => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { donations, cancelDonation } = useDonations();
  const donationId = route?.params?.donationId || 'batch-8491';
  const batch = donations.find((d) => d.id === donationId) || donations[0];

  const [showChatModal, setShowChatModal] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [liveLocation, setLiveLocation] = useState<ActiveMissionLocation | null>(null);
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  useEffect(() => {
    if (!batch?.id) return;

    // Real-time Subscription to Live Volunteer GPS Location for Active Mission
    const unsubLoc = locationService.subscribeToActiveMissionLocation(batch.id, (data) => {
      setLiveLocation(data);
    });

    // Real-time Subscription to Unread Chat Count (no push notifications)
    const unsubUnread = chatService.subscribeToUnreadCount(batch.id, user?.id || 'donor-1', (count) => {
      setUnreadChatCount(count);
    });

    return () => {
      unsubLoc();
      unsubUnread();
    };
  }, [batch?.id, user?.id]);

  const handleCallDriver = () => {
    const phone = batch.assignedVolunteerPhone || '+1 (555) 492-1029';
    Linking.openURL(`tel:${phone.replace(/[^0-9+]/g, '')}`);
  };

  const handleConfirmCancel = async () => {
    await cancelDonation(batch.id);
    navigation.navigate('DonorTabs');
  };

  // Compute live distance, ETA, accuracy badge, and freshness from real-time active mission GPS
  const distanceStr = liveLocation?.volunteerLocation
    ? locationService.calculateFormattedDistance(
        liveLocation.volunteerLocation.latitude,
        liveLocation.volunteerLocation.longitude,
        batch.donorLat || 37.7749,
        batch.donorLng || -122.4194
      )
    : '1.2 km';

  const etaStr = liveLocation?.volunteerLocation
    ? locationService.calculateETA(
        locationService.calculateDistance(
          liveLocation.volunteerLocation.latitude,
          liveLocation.volunteerLocation.longitude,
          batch.donorLat || 37.7749,
          batch.donorLng || -122.4194
        ),
        liveLocation.volunteerLocation.speed
      )
    : 'ETA unavailable';

  const accuracyMeters = liveLocation?.volunteerLocation?.accuracy;
  const freshness = locationService.getLocationFreshnessStatus(liveLocation?.volunteerLocation?.timestamp);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="high">
        <View style={styles.rowBetween}>
          <Badge label="LIVE DISPATCH TRACKING" type="info" />
          <GpsAccuracyBadge
            accuracy={accuracyMeters}
            accuracyCategory={liveLocation?.volunteerLocation?.accuracyCategory}
            isPrecise={liveLocation?.volunteerLocation?.isPrecise ?? true}
          />
        </View>
        <Text style={[styles.screenTitle, { color: colors.onSurface }]}>Batch #{batch?.id?.toUpperCase()} Status</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
          🚚 {batch.assignedVolunteerName || 'Alex Mercer'} • 🟢 On the way
        </Text>
        <Text style={{ fontSize: 12, color: freshness.status === 'stale' ? '#C62828' : colors.onSurfaceVariant, marginTop: 4 }}>
          {freshness.status === 'stale'
            ? '⚠️ Location hasn\'t updated recently.'
            : `Updated ${freshness.timeAgoStr}`}
        </Text>
      </Card>

      <Card variant="container">
        {/* Interactive Google Map Graphic View */}
        <View style={[styles.mapBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
          <View style={[styles.mapPin, { top: 15, left: 20, backgroundColor: colors.surfaceContainerHigh }]}>
            <Text style={[styles.pinText, { color: colors.onSurface }]}>🔴 {batch.donorName}</Text>
          </View>
          <View style={[styles.mapPin, { bottom: 20, right: 30, backgroundColor: colors.surfaceContainerHigh }]}>
            <Text style={[styles.pinText, { color: colors.onSurface }]}>🟢 {batch.claimedByNgoName || 'Hope Shelter'}</Text>
          </View>
          <Text style={[styles.mapWatermark, { color: colors.outlineVariant }]}>LIVE GOOGLE MAPS DISPATCH ROUTE</Text>
        </View>

        <Text style={[styles.stepTitle, { color: colors.primary, marginTop: 12 }]}>
          📍 Driver Location: {distanceStr} away
        </Text>
        <Text style={[styles.stepMeta, { color: colors.onSurfaceVariant }]}>
          ETA: {etaStr} • Driver: {batch.assignedVolunteerName || 'Alex Mercer'}
        </Text>

        <View style={styles.timeline}>
          <Text style={{ color: colors.primary, fontSize: 13, marginVertical: 4, fontWeight: '700' }}>
            ✓ Batch Created & AI Match Found
          </Text>
          <Text style={{ color: colors.primary, fontSize: 13, marginVertical: 4, fontWeight: '700' }}>
            ✓ Driver Accepted Mission
          </Text>
          <Text style={{ color: colors.secondary, fontSize: 13, marginVertical: 4, fontWeight: '700' }}>
            ⏱ Driver In Transit to Pickup
          </Text>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 13, marginVertical: 4 }}>
            ◯ Pickup Handover & QR Scan
          </Text>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 13, marginVertical: 4 }}>
            ◯ Delivery to {batch.claimedByNgoName || 'NGO Partner'}
          </Text>
        </View>

        <View style={styles.trackingBtnGrid}>
          <Button
            title="Call Driver"
            variant="secondary"
            icon={<Phone size={14} color={colors.onSecondary} />}
            onPress={handleCallDriver}
            style={{ flex: 1 }}
          />
          <Button
            title={unreadChatCount > 0 ? `Chat Driver (${unreadChatCount})` : 'Chat Driver'}
            variant="tonal"
            icon={<MessageSquare size={14} color={colors.primary} />}
            onPress={() => setShowChatModal(true)}
            style={{ flex: 1 }}
          />
        </View>

        <Button
          title="Open Handover QR Token"
          variant="ai"
          icon={<QrCode size={16} color={colors.onPrimaryContainer} />}
          onPress={() => navigation.navigate('QRScanner', { expectedId: batch.id, type: 'pickup' })}
          style={{ marginTop: 8 }}
        />

        <Button
          title="Cancel Donation Dispatch"
          variant="danger"
          icon={<XCircle size={16} color={colors.onErrorContainer} />}
          onPress={() => setShowCancelDialog(true)}
          style={{ marginTop: 8 }}
        />

        <Button
          title="Back to Dashboard"
          variant="outline"
          onPress={() => navigation.navigate('DonorTabs')}
          style={{ marginTop: 8 }}
        />
      </Card>

      {/* REAL-TIME VOLUNTEER CHAT MODAL */}
      <VolunteerChatModal
        visible={showChatModal}
        onClose={() => setShowChatModal(false)}
        missionId={batch.id}
        donationId={batch.id}
        volunteerId={batch.assignedVolunteerId || 'vol-101'}
        volunteerName={batch.assignedVolunteerName || 'Alex Mercer'}
        volunteerPhone={batch.assignedVolunteerPhone || '+1 (555) 492-1029'}
        donorId={batch.donorId || 'donor-1'}
        donorName={batch.donorName || 'Metro Fresh Market'}
        currentRole="donor"
        isMissionClosed={batch.status === 'delivered' || batch.status === 'cancelled'}
      />

      <ConfirmDialogModal
        visible={showCancelDialog}
        onClose={() => setShowCancelDialog(false)}
        onConfirm={handleConfirmCancel}
        title="Cancel Food Surplus Listing?"
        message="Are you sure you want to cancel this surplus dispatch? Nearby NGOs and assigned drivers will be notified immediately."
        confirmText="Yes, Cancel Listing"
      />
    </ScrollView>
  );
};

export const DonationHistoryScreen = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { filteredDonations, searchQuery, setSearchQuery, statusFilter, setStatusFilter, timeFilter, setTimeFilter } = useDonations();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Card variant="surface">
        <Badge label="RECOVERY AUDIT LOG" type="neutral" />
        <Text style={[styles.screenTitle, { color: colors.onSurface }]}>Donation Audit History</Text>
        <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>Verified tax-exempt impact receipts & logs</Text>
      </Card>

      {/* Real-time Search Input */}
      <Input
        label=""
        placeholder="Search history by title, NGO, or ID..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        containerStyle={{ marginTop: 8 }}
      />

      {/* Interactive Filter Chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
        <View style={styles.chipRow}>
          {['All', 'Completed', 'Pending', 'Delivered', 'Cancelled'].map((st) => {
            const isSelected = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surfaceContainerLow,
                    borderColor: isSelected ? colors.primary : colors.outlineVariant,
                  },
                ]}
                onPress={() => setStatusFilter(st as any)}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: isSelected ? colors.onPrimary : colors.onSurface }}>
                  {st}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {filteredDonations.length === 0 ? (
        <Card variant="container" style={{ padding: 24, alignItems: 'center' }}>
          <Text style={{ fontSize: 32 }}>📜</Text>
          <Text style={{ color: colors.onSurface, fontWeight: '700', fontSize: 16, marginTop: 8 }}>No Audit Logs Found</Text>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 12, marginTop: 4 }}>Try clearing search or filter query.</Text>
        </Card>
      ) : (
        filteredDonations.map((batch, idx) => (
          <TouchableOpacity key={`${batch.id}-${idx}`} onPress={() => navigation.navigate('DonationDetails', { donationId: batch.id })}>
            <Card variant="container" style={{ marginTop: 8 }}>
              <View style={styles.rowBetween}>
                <Badge label={batch.id.toUpperCase()} type={batch.status === 'delivered' ? 'success' : 'warning'} />
                <Text style={[styles.historyDate, { color: colors.onSurfaceVariant }]}>
                  {new Date(batch.createdAt).toLocaleDateString()}
                </Text>
              </View>
              <Text style={[styles.itemTitle, { color: colors.onSurface }]}>{batch.title}</Text>
              <Text style={[styles.itemMeta, { color: colors.onSurfaceVariant }]}>
                Recipient: {batch.claimedByNgoName || 'Pending NGO'} • {batch.totalKg} kg ({batch.co2SavedKg} kg CO2 Saved)
              </Text>
            </Card>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 20 },
  screenTitle: { fontSize: 24, fontWeight: '700', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4 },
  form: { marginTop: 12 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  imageBox: { height: 140, borderRadius: 10, borderWidth: 1, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', marginBottom: 12, overflow: 'hidden' },
  previewImg: { width: '100%', height: '100%' },
  fieldHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  fieldLabel: { fontSize: 13, fontWeight: '600' },
  gpsBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  gpsText: { fontSize: 12, fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  mapBox: { height: 130, borderRadius: 10, borderWidth: 1, marginVertical: 8, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  mapPin: { position: 'absolute', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
  pinText: { fontSize: 11, fontWeight: '600' },
  mapWatermark: { fontSize: 10, fontWeight: '700', letterSpacing: 2 },
  stepTitle: { fontSize: 16, fontWeight: '700' },
  stepMeta: { fontSize: 13, marginTop: 2 },
  timeline: { marginVertical: 12 },
  trackingBtnGrid: { flexDirection: 'row', gap: 10, marginTop: 8 },
  chipRow: { flexDirection: 'row', gap: 8 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyDate: { fontSize: 12 },
  itemTitle: { fontSize: 16, fontWeight: '700', marginTop: 4 },
  itemMeta: { fontSize: 12, marginTop: 2 },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 10, borderRadius: 8, marginTop: 8 },
  errorText: { fontSize: 12, fontWeight: '600', flex: 1 },
  aiPreviewBox: { marginTop: 12, padding: 12, borderRadius: 10, borderWidth: 1 },
  aiPreviewHeader: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
  nlpGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  nlpGridItem: { width: '48%', marginBottom: 4 },
  nlpLabel: { fontSize: 11, fontWeight: '600' },
  nlpVal: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  aiActionRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
});
