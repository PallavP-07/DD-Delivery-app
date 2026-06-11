import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useMemo,
} from "react";
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
} from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const AppBottomSheet = forwardRef(
  (
    {
      children,
      snapPoints = ["50%", "80%"],
      onClose,
      enablePanDownToClose = true,
    },
    ref
  ) => {
    const bottomSheetRef = useRef(null);
    const insets = useSafeAreaInsets();

    const memoSnapPoints = useMemo(() => snapPoints, [snapPoints]);

    // ✅ open sheet
    const open = useCallback(() => {
      bottomSheetRef.current?.present();
    }, []);

    // ✅ close sheet
    const close = useCallback(() => {
      bottomSheetRef.current?.dismiss();
    }, []);

    // expose methods
    useImperativeHandle(ref, () => ({
      open,
      close,
    }));

    // backdrop (tap outside closes)
    const renderBackdrop = useCallback(
      (props) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          pressBehavior="close"
        />
      ),
      []
    );

    return (
      <BottomSheetModal
        ref={bottomSheetRef}
        index={0}
        snapPoints={memoSnapPoints}
        enablePanDownToClose={enablePanDownToClose}
        backdropComponent={renderBackdrop}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
        onDismiss={onClose}
        handleIndicatorStyle={styles.handle}
      >
        <KeyboardAvoidingView
          style={[
            styles.container,
            { paddingBottom: insets.bottom + 16 },
          ]}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {children}
        </KeyboardAvoidingView>
      </BottomSheetModal>
    );
  }
);

export default AppBottomSheet;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  handle: {
    backgroundColor: "#D1D5DB",
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
  },
});