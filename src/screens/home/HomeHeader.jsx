import { Image, View } from "react-native";
import styles from "./homeStyles";

export default function HomeHeader() {
  return (
    <View style={styles.header}>
      <View style={styles.logoFrame}>
        <Image
          source={require("../../../assets/images/secura-logo2.png")}
          style={styles.logoImage}
          resizeMode="contain"
        />
      </View>
    </View>
  );
}
