import { Audio } from 'expo-av';

let sound: Audio.Sound | null = null;

export async function playOrderSound() {
  try {
    if (sound) {
      await sound.unloadAsync();
      sound = null;
    }

    const { sound: newSound } = await Audio.Sound.createAsync(
      require('../assets/audio/orders.wav'),
      {
        isLooping: true,
        volume: 1.0,
      }
    );

    sound = newSound;
    await sound.playAsync();

    console.log('🔊 Order sound playing');
  } catch (e) {
    console.log('❌ Sound error', e);
  }
}

export async function stopOrderSound() {
  if (sound) {
    await sound.stopAsync();
    await sound.unloadAsync();
    sound = null;
    console.log('🔇 Order sound stopped');
  }
}
