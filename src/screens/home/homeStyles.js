import { StyleSheet } from "react-native";

// Warna khusus layar Home
const NAVY = "#0F1B33";
const BLUE = "#2563EB";
const MUTED = "#5B6B86";

// Ukuran aset logo dan area logo yang terlihat (px pada aset asli, sudah + margin)
const LOGO_ASSET = { w: 1280, h: 720 };
const LOGO_CROP = { x: 28, y: 191, w: 1228, h: 393 };
const pct = (value) => `${(value * 100).toFixed(4)}%`;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EDF2FB",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 110,
  },

  // Logo: aset 1280x720 punya area transparan besar di sekeliling logo.
  // Frame hanya menampilkan area logo (dengan sedikit margin) dan gambar
  // diskalakan proporsional di dalamnya, sehingga tidak terpotong/terdistorsi.
  // Ukuran memakai persentase + aspectRatio (bukan Dimensions/window) agar
  // hasil render server dan klien identik (tidak ada hydration mismatch).
  header: {
    marginBottom: 12,
    marginTop: 4,
  },
  logoFrame: {
    width: "48%",
    maxWidth: 203,
    aspectRatio: LOGO_CROP.w / LOGO_CROP.h,
    overflow: "hidden",
  },
  logoImage: {
    position: "absolute",
    width: pct(LOGO_ASSET.w / LOGO_CROP.w),
    height: pct(LOGO_ASSET.h / LOGO_CROP.h),
    left: pct(-LOGO_CROP.x / LOGO_CROP.w),
    top: pct(-LOGO_CROP.y / LOGO_CROP.h),
  },

  // Link Scanner Card
  card: {
    backgroundColor: "#D6E6FE",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#C3DAFB",
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 12,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: NAVY,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 13,
    fontWeight: "400",
    color: "#4A5B78",
    marginBottom: 14,
  },
  inputBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#BBD3F8",
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 72,
    marginBottom: 12,
  },
  inputIcon: {
    marginRight: 10,
    marginTop: 1,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: NAVY,
    textAlignVertical: "top",
    padding: 0,
  },
  checkButton: {
    backgroundColor: BLUE,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  checkButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  // Share Link: aksi sekunder (tanpa latar putih)
  shareButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginTop: 4,
  },
  shareButtonText: {
    color: "#1D4ED8",
    fontSize: 13,
    fontWeight: "500",
  },

  // Security Status Card
  protectedCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E1E9F7",
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  protectedIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#EEF4FE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  protectedTextContainer: {
    flex: 1,
  },
  protectedTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: BLUE,
    marginBottom: 1,
  },
  protectedSubtitle: {
    fontSize: 12,
    fontWeight: "400",
    color: MUTED,
  },

  // Recent Checks
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: NAVY,
  },
  viewAll: {
    paddingVertical: 4,
    paddingLeft: 12,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: "600",
    color: BLUE,
  },
  recentList: {
    gap: 8,
  },
  historyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E6EDF8",
    paddingVertical: 8,
    paddingLeft: 10,
    paddingRight: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  historyTexts: {
    flex: 1,
  },
  historyHost: {
    fontSize: 14,
    fontWeight: "700",
    color: NAVY,
    marginBottom: 1,
  },
  historyStatus: {
    fontSize: 12,
    fontWeight: "600",
  },
  historyRight: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
  },
  historyTime: {
    fontSize: 11,
    color: MUTED,
    fontWeight: "400",
    marginRight: 2,
  },
  // Teks status memakai warna lebih gelap agar kontras di latar putih
  textRed: {
    color: "#DC2626",
  },
  textOrange: {
    color: "#B45309",
  },
  textGreen: {
    color: "#047857",
  },

  // Empty state
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E6EDF8",
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: NAVY,
    marginTop: 6,
    marginBottom: 2,
  },
  emptyText: {
    fontSize: 12,
    fontWeight: "400",
    color: MUTED,
    textAlign: "center",
  },
});

export default styles;
