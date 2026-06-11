import { Audio } from "expo-av";

let sound = null;
let soundTimeout = null;

/* 🔊 START SOUND */
export async function startOrderAlert() {
  try {
    // stop previous sound if exists
    if (sound) {
      await sound.unloadAsync();
      sound = null;
    }

    const { sound: newSound } = await Audio.Sound.createAsync(
      require("../../assets/audio/order.wav"),
      {
        isLooping: true,
        volume: 1.0,
      },
    );

    sound = newSound;
    await sound.playAsync();

    console.log("🔊 Order sound playing");

    // ⏱ auto stop after 20 sec
    if (soundTimeout) clearTimeout(soundTimeout);

    soundTimeout = setTimeout(() => {
      stopOrderAlert();
    }, 20000);
  } catch (e) {
    console.log("❌ Sound error", e);
  }
}

/* 🔇 STOP SOUND */
export async function stopOrderAlert() {
  try {
    if (soundTimeout) {
      clearTimeout(soundTimeout);
      soundTimeout = null;
    }

    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      sound = null;
      console.log("🔇 Order sound stopped");
    }
  } catch (e) {
    console.log("❌ Stop error", e);
  }
}
