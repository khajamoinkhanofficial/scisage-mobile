import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, Image,
  StyleSheet, ScrollView, Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { T } from "../services/theme";

const TIPS = [
  { icon: "🌿", text: "Draw a plant and label: leaf, stem, roots, flower" },
  { icon: "💧", text: "Sketch the water cycle with arrows showing direction" },
  { icon: "📝", text: "Write your answer on paper and photograph it" },
  { icon: "🔬", text: "Draw and label a diagram from your textbook" },
];

export default function LabScreen({ onImageReady }) {
  const [preview, setPreview] = useState(null);
  const [b64, setB64] = useState(null);
  const [mime, setMime] = useState(null);

  const pickImage = async (useCamera) => {
    const permission = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission needed", "Please allow access in your phone settings.");
      return;
    }

    const result = useCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.8, base64: true })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.8, base64: true, mediaTypes: ImagePicker.MediaTypeOptions.Images });

    if (result.canceled) return;

    const asset = result.assets[0];
    setPreview(asset.uri);
    setMime(asset.mimeType || "image/jpeg");

    // Get base64
    if (asset.base64) {
      setB64(asset.base64);
    } else {
      const base64 = await FileSystem.readAsStringAsync(asset.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      setB64(base64);
    }
  };

  const sendToSage = () => {
    if (!b64) return;
    onImageReady(b64, mime);
    setPreview(null);
    setB64(null);
    setMime(null);
    Alert.alert("📸 Sent!", "Sage is analysing your drawing. Go to the Chat tab to see the feedback!");
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>

      <Text style={styles.heading}>🔬 Lab Camera</Text>
      <Text style={styles.sub}>
        Take a photo of your science drawing and Sage will analyse your labels using real AI!
      </Text>

      {!preview ? (
        <>
          {/* Camera buttons */}
          <TouchableOpacity style={styles.cameraBtn} onPress={() => pickImage(true)}>
            <Text style={{ fontSize: 36 }}>📸</Text>
            <Text style={styles.cameraBtnText}>Take a Photo Now</Text>
            <Text style={styles.cameraBtnSub}>Opens your camera</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.galleryBtn} onPress={() => pickImage(false)}>
            <Text style={{ fontSize: 28 }}>🖼️</Text>
            <Text style={styles.galleryBtnText}>Choose from Gallery</Text>
          </TouchableOpacity>

          {/* Tips */}
          <Text style={[styles.sectionLabel, { marginTop: 24 }]}>WHAT TO TRY</Text>
          {TIPS.map((t, i) => (
            <View key={i} style={styles.tipCard}>
              <Text style={{ fontSize: 22 }}>{t.icon}</Text>
              <Text style={styles.tipText}>{t.text}</Text>
            </View>
          ))}

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>🧠 How it works</Text>
            <Text style={styles.infoText}>
              Sage uses Claude's Vision AI to read your diagram. It will{"\n"}
              ✅ Praise correct labels{"\n"}
              ❓ Ask a question about anything missing or wrong{"\n"}
              📖 Compare against your uploaded textbook
            </Text>
          </View>
        </>
      ) : (
        <>
          {/* Preview */}
          <Image source={{ uri: preview }} style={styles.preview} resizeMode="contain" />

          <TouchableOpacity style={styles.sendBtn} onPress={sendToSage}>
            <Text style={styles.sendBtnText}>🌿 Ask Sage to Analyse →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.retakeBtn}
            onPress={() => { setPreview(null); setB64(null); }}
          >
            <Text style={styles.retakeBtnText}>✕ Retake / Choose Different</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: T.bg },
  heading: { color: T.text, fontSize: 22, fontWeight: "700", marginBottom: 8 },
  sub: { color: T.muted, fontSize: 13, lineHeight: 20, marginBottom: 20 },
  cameraBtn: {
    backgroundColor: T.card, borderWidth: 2, borderColor: T.accent,
    borderRadius: 16, padding: 28,
    alignItems: "center", gap: 8, marginBottom: 12,
  },
  cameraBtnText: { color: T.text, fontSize: 17, fontWeight: "700" },
  cameraBtnSub: { color: T.muted, fontSize: 12 },
  galleryBtn: {
    backgroundColor: T.surface, borderWidth: 1, borderColor: T.border,
    borderRadius: 14, padding: 16,
    flexDirection: "row", alignItems: "center",
    gap: 12, marginBottom: 4,
  },
  galleryBtnText: { color: T.text, fontSize: 15, fontWeight: "600" },
  sectionLabel: {
    color: T.muted, fontSize: 10, letterSpacing: 1.2,
    textTransform: "uppercase", marginBottom: 10,
  },
  tipCard: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: T.surface, borderWidth: 1, borderColor: T.border,
    borderRadius: 10, padding: 12, marginBottom: 8,
  },
  tipText: { color: T.muted, fontSize: 13, flex: 1, lineHeight: 18 },
  infoBox: {
    marginTop: 16, backgroundColor: "#0a2010",
    borderWidth: 1, borderColor: T.border,
    borderRadius: 12, padding: 14,
  },
  infoTitle: { color: T.warm, fontSize: 13, fontWeight: "700", marginBottom: 8 },
  infoText: { color: T.muted, fontSize: 12, lineHeight: 20 },
  preview: {
    width: "100%", height: 280,
    borderRadius: 14, borderWidth: 1, borderColor: T.border,
    marginBottom: 16, backgroundColor: T.surface,
  },
  sendBtn: {
    backgroundColor: T.accent, borderRadius: 14,
    padding: 16, alignItems: "center", marginBottom: 12,
  },
  sendBtnText: { color: "#0d1a10", fontSize: 16, fontWeight: "700" },
  retakeBtn: {
    borderWidth: 1, borderColor: T.border, borderRadius: 14,
    padding: 14, alignItems: "center",
  },
  retakeBtnText: { color: T.muted, fontSize: 14 },
});
