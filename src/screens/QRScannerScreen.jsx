import { useEffect, useRef, useState } from "react";

import { ActivityIndicator, Animated, Easing, Linking, Platform, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from "react-native";

import { Camera, CameraView, useCameraPermissions } from "expo-camera";

import * as ImagePicker from "expo-image-picker";

import { analyzeLink } from "../services/linkAnalysisService";

import { createScanRecord } from "./HomeScreen";

import { classifyQRPayload } from "../utils/qrClassifier";

import { Ionicons } from "@expo/vector-icons";

const PRIMARY_COLOR = "#5B8DEF";

export default function QRScannerScreen({ onBack, onScanComplete, onShowDialog }) {
  const [permission, requestPermission] = useCameraPermissions();

  const [torchEnabled, setTorchEnabled] = useState(false);

  const [scanned, setScanned] = useState(false);

  const [scannedData, setScannedData] = useState("");

  const [scanResult, setScanResult] = useState(null);

  const [cameraError, setCameraError] = useState(false);

  const scanLock = useRef(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [analysisError, setAnalysisError] = useState(null);

  const analysisRequestRef = useRef(null);

  const [isPickingImage, setIsPickingImage] = useState(false);

  const showGalleryAlert = (tone, title, message) => {
    if (onShowDialog) {
      onShowDialog({ tone, title, message });
      return;
    }

    Alert.alert(title, message);
  };

  useEffect(() => {
    return () => {
      analysisRequestRef.current?.abort();
      analysisRequestRef.current = null;
    };
  }, []);

  const { width } = useWindowDimensions();

  const cameraSize = Math.min(width - 48, 420);

  const frameSize = cameraSize * 0.76;

  const scanAnimation = useRef(new Animated.Value(0)).current;

  const scanLineTranslateY = scanAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [8, frameSize - 10],
  });

  const handleBarcodeScanned = ({ data }) => {
    if (scanLock.current) {
      return;
    }

    scanLock.current = true;

    const result = classifyQRPayload(data);

    setScanned(true);

    setTorchEnabled(false);

    setScannedData(result.supported ? result.url : "");

    setScanResult(result);
  };

  const handleScanAgain = () => {
    if (analysisRequestRef.current) {
      return;
    }

    setScannedData("");

    setScanResult(null);

    setAnalysisError(null);

    setScanned(false);

    setTorchEnabled(false);

    scanLock.current = false;
  };

  const handleBack = () => {
    analysisRequestRef.current?.abort();

    onBack?.();
  };

  const handleConfirm = async () => {
    if (!scanResult?.supported || analysisRequestRef.current) {
      return;
    }

    const url = scanResult.url;

    const controller = new AbortController();

    analysisRequestRef.current = controller;

    setIsAnalyzing(true);

    setAnalysisError(null);

    try {
      // Analyze QR URL using existing Hybrid Detection.

      const result = await analyzeLink(url, {
        signal: controller.signal,
      });

      if (controller.signal.aborted || result === null) {
        return;
      }

      // Create a complete scan record.

      const record = createScanRecord(url, result, "qr");

      // Save result to shared History
      // and return to Home Screen.

      onScanComplete(record);
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      setAnalysisError(error.message || "Unable to complete the security check.");
    } finally {
      if (analysisRequestRef.current === controller) {
        analysisRequestRef.current = null;

        if (!controller.signal.aborted) {
          setIsAnalyzing(false);
        }
      }
    }
  };

  const handlePermission = async () => {
    try {
      if (permission?.canAskAgain === false) {
        await Linking.openSettings();
      } else {
        await requestPermission();
      }
    } catch {
      setCameraError(true);
    }
  };

  const scanImageOnWeb = async (imageUri) => {
    if (typeof window === "undefined" || !("BarcodeDetector" in window)) {
      throw new Error("WEB_UNSUPPORTED");
    }

    if (typeof window.BarcodeDetector.getSupportedFormats === "function") {
      const supported = await window.BarcodeDetector.getSupportedFormats();
      if (!supported.includes("qr_code")) {
        throw new Error("WEB_UNSUPPORTED");
      }
    }

    const img = await new Promise((resolve, reject) => {
      const image = new window.Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = imageUri;
    });

    const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
    const codes = await detector.detect(img);
    return codes.map((code) => ({ data: code.rawValue }));
  };

  const handlePickFromGallery = async () => {
    if (isPickingImage || isAnalyzing || scanLock.current) {
      return;
    }

    setIsPickingImage(true);

    try {
      if (Platform.OS !== "web") {
        const mediaPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!mediaPermission.granted) {
          showGalleryAlert(
            "warning",
            "Gallery Access Required",
            mediaPermission.canAskAgain === false
              ? "Please allow photo library access in your device settings to scan QR codes from your gallery."
              : "Allow photo library access to pick a QR code image."
          );
          return;
        }
      }

      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
      });

      if (pickerResult.canceled || !pickerResult.assets?.[0]?.uri) {
        return;
      }

      const imageUri = pickerResult.assets[0].uri;

      const results =
        Platform.OS === "web"
          ? await scanImageOnWeb(imageUri)
          : await Camera.scanFromURLAsync(imageUri, ["qr"]);

      const qrData = results?.find((item) => item?.data)?.data;

      if (!qrData) {
        showGalleryAlert(
          "warning",
          "No QR Code Found",
          "Could not detect a QR code in the selected image. Please try a clearer image."
        );
        return;
      }

      handleBarcodeScanned({ data: qrData });
   } catch (error) {
      console.error("[SECURA QR] Gallery scan error:", error);
      if (error?.message === "WEB_UNSUPPORTED") {
        showGalleryAlert(
          "info",
          "Mobile Device Required",
          "Scanning QR codes from gallery images is not supported in this browser. Please test using Expo Go on your phone."
        );
      } else {
        showGalleryAlert(
          "error",
          "Unable to Scan Image",
          "Something went wrong while reading the selected image. Please try another photo."
        );
      }
    } finally {
      setIsPickingImage(false);
    }
  };

  useEffect(() => {
    scanAnimation.setValue(0);

    if (!permission?.granted || scanned || cameraError) {
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnimation, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),

        Animated.timing(scanAnimation, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => {
      animation.stop();
      scanAnimation.stopAnimation();
    };
  }, [permission?.granted, scanned, cameraError, scanAnimation, frameSize]);

  return (
    <View style={styles.container}>
      {/* Header */}

      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton} onPress={handleBack} accessibilityLabel="Go back">
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Scan QR Code</Text>

        <TouchableOpacity style={[styles.headerButton, torchEnabled && styles.torchActive]} disabled={!permission?.granted || scanned || cameraError} onPress={() => setTorchEnabled((prev) => !prev)} accessibilityLabel="Toggle flashlight">
          <Ionicons name={torchEnabled ? "flashlight" : "flashlight-outline"} size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Permission loading */}

      {!permission ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={PRIMARY_COLOR} />
        </View>
      ) : !permission.granted && !scanned ? (
        /* Camera permission */

        <View style={styles.centerContent}>
          <Ionicons name="camera-outline" size={64} color={PRIMARY_COLOR} />

          <Text style={styles.stateTitle}>Camera Access Required</Text>

          <Text style={styles.stateDescription}>Allow camera access to scan QR codes and check suspicious links.</Text>

          <TouchableOpacity style={styles.primaryButton} onPress={handlePermission}>
            <Text style={styles.buttonText}>{permission.canAskAgain === false ? "Open Settings" : "Allow Camera"}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.galleryButton, isPickingImage && { opacity: 0.7 }]}
            onPress={handlePickFromGallery}
            disabled={isPickingImage}
            accessibilityRole="button"
            accessibilityLabel="Choose QR code from gallery"
          >
            <View style={styles.buttonContent}>
              {isPickingImage ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="images-outline" size={18} color="#FFFFFF" />
              )}
              <Text style={styles.galleryButtonText}>
                {isPickingImage ? "Reading QR..." : "Choose from Gallery"}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      ) : cameraError && !scanned ? (
        /* Camera error */

        <View style={styles.centerContent}>
          <Ionicons name="alert-circle-outline" size={56} color="#F59E0B" />

          <Text style={styles.stateTitle}>Camera Unavailable</Text>

          <Text style={styles.stateDescription}>Unable to start the camera. Please try again.</Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => {
              setCameraError(false);
              handleScanAgain();
            }}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.galleryButton, isPickingImage && { opacity: 0.7 }]}
            onPress={handlePickFromGallery}
            disabled={isPickingImage}
            accessibilityRole="button"
            accessibilityLabel="Choose QR code from gallery"
          >
            <View style={styles.buttonContent}>
              {isPickingImage ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="images-outline" size={18} color="#FFFFFF" />
              )}
              <Text style={styles.galleryButtonText}>
                {isPickingImage ? "Reading QR..." : "Choose from Gallery"}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      ) : scanned ? (
        <View style={styles.centerContent}>
          {isAnalyzing ? <ActivityIndicator size="large" color={PRIMARY_COLOR} /> : <Ionicons name={scanResult?.supported ? "link-outline" : "alert-circle-outline"} size={64} color={scanResult?.supported ? PRIMARY_COLOR : "#F59E0B"} />}

          <Text style={styles.stateTitle}>{isAnalyzing ? "Checking link..." : scanResult?.supported ? "Link Detected" : "Unsupported QR Code"}</Text>

          <Text style={styles.stateDescription}>{isAnalyzing ? "Analyzing the link for potential security threats." : scanResult?.supported ? "Check this link before opening it." : scanResult?.message}</Text>

          {scanResult?.supported && (
            <>
              <View style={styles.payloadCard}>
                <Text style={styles.payloadLabel}>Detected link</Text>

                <Text style={styles.payloadValue} numberOfLines={5}>
                  {scannedData}
                </Text>
              </View>

              {analysisError && (
                <View style={styles.analysisErrorCard}>
                  <Ionicons name="alert-circle-outline" size={20} color="#FBBF24" />

                  <Text style={styles.analysisErrorText}>{analysisError}</Text>
                </View>
              )}

              {!isAnalyzing && <Text style={styles.stateDescription}>Checking sends this link to our security service and threat intelligence provider. Do not scan private or sensitive links.</Text>}

              <TouchableOpacity
                style={[styles.primaryButton, isAnalyzing && { opacity: 0.7 }]}
                onPress={handleConfirm}
                disabled={isAnalyzing}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: isAnalyzing,
                  busy: isAnalyzing,
                }}
              >
                <View style={styles.buttonContent}>
                  {isAnalyzing && <ActivityIndicator size="small" color="#FFFFFF" />}

                  <Text style={styles.buttonText}>{isAnalyzing ? "Checking..." : analysisError ? "Try Again" : "Check Link"}</Text>
                </View>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity style={[styles.secondaryButton, isAnalyzing && { opacity: 0.4 }]} onPress={handleScanAgain} disabled={isAnalyzing}>
            <Text style={styles.secondaryButtonText}>Scan Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        /* Camera scanner */

        <View style={styles.scannerContent}>
          <View
            style={[
              styles.cameraContainer,
              {
                width: cameraSize,
                height: cameraSize,
              },
            ]}
          >
            <CameraView
              style={{
                width: cameraSize,
                height: cameraSize,
              }}
              facing="back"
              enableTorch={torchEnabled}
              barcodeScannerSettings={{
                barcodeTypes: ["qr"],
              }}
              onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
              onCameraReady={() => {
                console.log("[SECURA QR] Camera ready");
                console.log("[SECURA QR] Camera size:", cameraSize);
              }}
              onMountError={(error) => {
                console.log("[SECURA QR] Camera error:", error.message);
                setCameraError(true);
              }}
            />

            <View
              pointerEvents="none"
              style={[
                styles.cameraOverlay,
                {
                  width: cameraSize,
                  height: cameraSize,
                },
              ]}
            >
              <View
                style={[
                  styles.scanFrame,
                  {
                    width: frameSize,
                    height: frameSize,
                  },
                ]}
              >
                <View style={[styles.corner, styles.topLeft]} />

                <View style={[styles.corner, styles.topRight]} />

                <View style={[styles.corner, styles.bottomLeft]} />

                <View style={[styles.corner, styles.bottomRight]} />

                <Animated.View
                  style={[
                    styles.scanLine,
                    {
                      transform: [
                        {
                          translateY: scanLineTranslateY,
                        },
                      ],
                    },
                  ]}
                />
              </View>
            </View>
          </View>

          <Text style={styles.instructionTitle}>Align the QR code inside the frame</Text>

          <Text style={styles.instructionText}>Scan a QR code to check its link for potential security threats.</Text>

          <TouchableOpacity
            style={[styles.galleryIconButton, isPickingImage && { opacity: 0.7 }]}
            onPress={handlePickFromGallery}
            disabled={isPickingImage}
            accessibilityRole="button"
            accessibilityLabel="Choose QR code from gallery"
          >
            <View style={styles.galleryIconCircle}>
              {isPickingImage ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="images-outline" size={22} color="#FFFFFF" />
              )}
            </View>
            <Text style={styles.galleryIconLabel}>
              {isPickingImage ? "Reading..." : "Gallery"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Security notice */}

      <View style={styles.securityNotice}>
        <Ionicons name="shield-checkmark-outline" size={18} color={PRIMARY_COLOR} />

        <Text style={styles.securityText}>Links are never opened automatically.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },

  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#293344",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  torchActive: {
    backgroundColor: PRIMARY_COLOR,
  },

  scannerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  cameraContainer: {
    position: "relative",
    backgroundColor: "#000000",
  },

  cameraOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },

  scanFrame: {
    position: "relative",
    backgroundColor: "transparent",
  },

  corner: {
    position: "absolute",
    width: 38,
    height: 38,
    borderColor: PRIMARY_COLOR,
  },

  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 5,
    borderLeftWidth: 5,
    borderTopLeftRadius: 16,
  },

  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 5,
    borderRightWidth: 5,
    borderTopRightRadius: 16,
  },

  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 5,
    borderLeftWidth: 5,
    borderBottomLeftRadius: 16,
  },

  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 5,
    borderRightWidth: 5,
    borderBottomRightRadius: 16,
  },

  scanLine: {
    position: "absolute",
    top: 0,
    left: 4,
    right: 4,
    height: 2,
    borderRadius: 2,
    backgroundColor: PRIMARY_COLOR,
    opacity: 0.9,
    shadowColor: PRIMARY_COLOR,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },

  instructionTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 24,
  },

  instructionText: {
    color: "#9DAFC8",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
  },

  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 14,
  },

  stateTitle: {
    fontSize: 21,
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
  },

  stateDescription: {
    fontSize: 14,
    color: "#9DAFC8",
    textAlign: "center",
    lineHeight: 21,
  },

  primaryButton: {
    width: "100%",
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 6,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  secondaryButton: {
    paddingVertical: 12,
    alignItems: "center",
  },

  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: PRIMARY_COLOR,
  },

  payloadCard: {
    width: "100%",
    backgroundColor: "#293344",
    borderRadius: 16,
    padding: 16,
  },

  payloadLabel: {
    color: "#9DAFC8",
    fontSize: 12,
    marginBottom: 8,
  },

  payloadValue: {
    color: "#FFFFFF",
    fontSize: 14,
    lineHeight: 21,
  },

  securityNotice: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 22,
    paddingHorizontal: 20,
  },

  securityText: {
    color: "#9DAFC8",
    fontSize: 12,
    flexShrink: 1,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  analysisErrorCard: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F59E0B15",
    borderWidth: 1,
    borderColor: "#F59E0B40",
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },

  analysisErrorText: {
    flex: 1,
    color: "#FBBF24",
    fontSize: 13,
    lineHeight: 20,
  },

 galleryButton: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#3B4A63",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 22,
  },

  galleryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  galleryIconButton: {
    alignItems: "center",
    marginTop: 22,
    gap: 8,
  },

  galleryIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#293344",
    borderWidth: 1,
    borderColor: "#3B4A63",
    alignItems: "center",
    justifyContent: "center",
  },

  galleryIconLabel: {
    color: "#9DAFC8",
    fontSize: 12,
    fontWeight: "600",
  },
});
