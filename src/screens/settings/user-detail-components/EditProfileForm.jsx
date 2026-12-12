import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Alert, Image, Platform, ScrollView, TextInput, TouchableOpacity, View } from "react-native";
import Text, { scaleTextStyle } from "@/components/AppText";
import { setProfile, useProfile } from "@/services/profile";
import { useSettings } from "@/services/settings";
import { validateEmail } from "@/utils/validation";
import styles from "./userDetailStyles";

function validateName(value) {
  const v = value.trim();

  if (!v) return "Name is required";

  if (v.length > 50) return "Name must be at most 50 characters";

  return undefined;
}

export default function EditProfileForm({ onClose }) {
  const profile = useProfile();
  const { largeText } = useSettings();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [photoUri, setPhotoUri] = useState(profile.photoUri);
  const [nameError, setNameError] = useState(undefined);
  const [emailError, setEmailError] = useState(undefined);

  const handleName = (text) => {
    setName(text);
    setNameError(validateName(text));
  };

  const handleEmail = (text) => {
    setEmail(text);
    setEmailError(validateEmail(text));
  };

  const pickPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch {
      const msg = "Cannot open the photo library. Please try again.";
      if (Platform.OS === "web") {
        alert(msg);
      } else {
        Alert.alert("Error", msg);
      }
    }
  };

  const handleSave = () => {
    const nextNameError = validateName(name);
    const nextEmailError = validateEmail(email);

    setNameError(nextNameError);
    setEmailError(nextEmailError);

    if (nextNameError || nextEmailError) return;

    setProfile({ name: name.trim(), email: email.trim(), photoUri });
    onClose();
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.8}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={22} color="#4E8DF8" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
      </View>

      <View style={styles.photoWrap}>
        <View style={styles.photoPreview}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.photoPreviewImage} />
          ) : (
            <Ionicons name="person" size={44} color="#4E8DF8" />
          )}
        </View>
        <View style={styles.photoActions}>
          <TouchableOpacity activeOpacity={0.8} onPress={pickPhoto}>
            <Text style={styles.linkText}>{photoUri ? "Change photo" : "Add photo"}</Text>
          </TouchableOpacity>
          {photoUri ? (
            <TouchableOpacity activeOpacity={0.8} onPress={() => setPhotoUri(null)}>
              <Text style={styles.linkTextDanger}>Remove photo</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={styles.fieldWrap}>
        <Text style={styles.fieldLabel}>Name</Text>
        <TextInput
          style={scaleTextStyle([styles.fieldInput, nameError && styles.fieldInputError], largeText)}
          value={name}
          onChangeText={handleName}
          placeholder="Your name"
          placeholderTextColor="#8FA3C7"
          autoCapitalize="words"
        />
        {nameError ? <Text style={styles.fieldError}>{nameError}</Text> : null}
      </View>

      <View style={styles.fieldWrap}>
        <Text style={styles.fieldLabel}>Email</Text>
        <TextInput
          style={scaleTextStyle([styles.fieldInput, emailError && styles.fieldInputError], largeText)}
          value={email}
          onChangeText={handleEmail}
          placeholder="you@example.com"
          placeholderTextColor="#8FA3C7"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {emailError ? (
          <Text style={styles.fieldError}>{emailError}</Text>
        ) : (
          <Text style={styles.fieldHint}>
            Only changes the email shown in the app. Your sign-in email stays the same.
          </Text>
        )}
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.cancelButton} activeOpacity={0.8} onPress={onClose}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton} activeOpacity={0.8} onPress={handleSave}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
