import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet } from 'react-native';

export default function GradientSplash() {
    return (
        <LinearGradient
            colors={['#0F2027', '#203A43', '#2C5364']}
            style={styles.container}
        >
            <Image
                source={require('@/assets/png/logo.png')}
                style={styles.logo}
            />
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        width: "100%",
        height: "100%",
    },
    logo: {
        width: 160,
        height: 160,
        resizeMode: 'contain',
    },
});
