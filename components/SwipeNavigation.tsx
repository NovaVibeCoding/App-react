import React, { PropsWithChildren, useRef } from "react";
import { View, PanResponder, StyleSheet, Animated } from "react-native";
import { useRouter, usePathname } from "expo-router";

const TAB_ROUTES = [
  "/dashboard",
  "/planning",
  "/lessons",
  "/homework",
  "/grades",
  "/settings",
];

interface SwipeNavigationProps extends PropsWithChildren {
  currentRoute?: string;
}

export function SwipeNavigation({ children, currentRoute }: SwipeNavigationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const pan = useRef(new Animated.Value(0)).current;

  const route = currentRoute ?? pathname;
  const currentIndex = TAB_ROUTES.indexOf(route);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 15 && Math.abs(gestureState.dy) < 50;
      },
      onPanResponderGrant: () => {
        pan.setValue(0);
      },
      onPanResponderMove: (evt, gestureState) => {
        pan.setValue(gestureState.dx);
      },
      onPanResponderRelease: (evt, gestureState) => {
        const threshold = 80;
        
        if (gestureState.dx > threshold && currentIndex > 0) {
          Animated.timing(pan, {
            toValue: 300,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            router.push(TAB_ROUTES[currentIndex - 1] as any);
            pan.setValue(0);
          });
        } else if (gestureState.dx < -threshold && currentIndex < TAB_ROUTES.length - 1) {
          Animated.timing(pan, {
            toValue: -300,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            router.push(TAB_ROUTES[currentIndex + 1] as any);
            pan.setValue(0);
          });
        } else {
          Animated.spring(pan, {
            toValue: 0,
            useNativeDriver: true,
            friction: 8,
          }).start();
        }
      },
    })
  ).current;

  const translateX = pan.interpolate({
    inputRange: [-300, 0, 300],
    outputRange: [-300, 0, 300],
    extrapolate: "clamp" as const,
  });

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <Animated.View 
        style={[
          styles.content,
          {
            transform: [{ translateX }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
