import { Image } from 'expo-image';
import { Platform, StyleSheet, useWindowDimensions } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures, useTapGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

const MAX = 5;
// Full resolution keeps zoomed photos sharp; Android crashes when drawing very large bitmaps.
const FULL_SIZE = Platform.OS === 'ios';
const clamp = (v: number, lim: number) => {
  'worklet';
  return Math.min(lim, Math.max(-lim, v));
};

/** Pinch around the fingers, drag while zoomed, double tap to zoom in and out. */
export function ZoomableImage({ uri, label }: { uri: string; label: string }) {
  const { width, height } = useWindowDimensions();
  const scale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  const zoomBy = (next: number, focalX: number, focalY: number) => {
    'worklet';
    const s = Math.min(MAX, Math.max(1, next));
    const k = s / scale.get();
    const fx = focalX - width / 2;
    const fy = focalY - height / 2;
    scale.set(s);
    x.set(clamp(fx - (fx - x.get()) * k, ((s - 1) * width) / 2));
    y.set(clamp(fy - (fy - y.get()) * k, ((s - 1) * height) / 2));
  };
  const pinch = usePinchGesture({
    onUpdate: (e) => {
      'worklet';
      zoomBy(scale.get() * e.scaleChange, e.focalX, e.focalY);
    },
  });
  const pan = usePanGesture({
    averageTouches: true,
    onUpdate: (e) => {
      'worklet';
      const s = scale.get();
      x.set(clamp(x.get() + e.changeX, ((s - 1) * width) / 2));
      y.set(clamp(y.get() + e.changeY, ((s - 1) * height) / 2));
    },
  });
  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: (e) => {
      'worklet';
      const s = scale.get() > 1 ? 1 : 2.5;
      scale.set(withTiming(s));
      x.set(withTiming(s === 1 ? 0 : clamp((width / 2 - e.x) * (s - 1), ((s - 1) * width) / 2)));
      y.set(withTiming(s === 1 ? 0 : clamp((height / 2 - e.y) * (s - 1), ((s - 1) * height) / 2)));
    },
  });
  const gesture = useSimultaneousGestures(pinch, pan, doubleTap);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: scale.get() }] }));

  return (
    <GestureDetector gesture={gesture}>
      {/* The detector sits on a view that does not move, so focal points stay in screen coordinates. */}
      <Animated.View style={StyleSheet.absoluteFill} collapsable={false}>
        <Animated.View style={[StyleSheet.absoluteFill, style]}>
          <Image source={{ uri }} contentFit="contain" allowDownscaling={!FULL_SIZE} style={StyleSheet.absoluteFill} accessible accessibilityRole="image" accessibilityLabel={label} />
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}
