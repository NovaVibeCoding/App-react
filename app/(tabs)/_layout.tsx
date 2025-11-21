import { Tabs } from "expo-router";
import { Home, Calendar, BookOpen, CheckSquare, PieChart } from "lucide-react-native";
import React from "react";
import { theme } from "../../theme";
import { Platform } from "react-native";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.colors.brand.primary,
        tabBarInactiveTintColor: theme.colors.text.secondary,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "rgba(10, 10, 10, 0.95)",
          borderTopColor: "transparent",
          borderTopWidth: 0,
          height: Platform.OS === "ios" ? 85 : 65,
          paddingBottom: Platform.OS === "ios" ? 25 : 10,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600" as const,
        },
        unmountOnBlur: false,
        lazy: true,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Accueil",
          tabBarIcon: ({ color, focused }) => (
            <Home 
              color={color} 
              size={focused ? 26 : 24} 
              fill={focused ? color : "none"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="planning"
        options={{
          title: "Planning",
          tabBarIcon: ({ color, focused }) => (
            <Calendar 
              color={color} 
              size={focused ? 26 : 24}
              fill={focused ? color : "none"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="lessons"
        options={{
          title: "Cours",
          tabBarIcon: ({ color, focused }) => (
            <BookOpen 
              color={color} 
              size={focused ? 26 : 24}
              fill={focused ? color : "none"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="homework"
        options={{
          title: "Tâches",
          tabBarIcon: ({ color, focused }) => (
            <CheckSquare 
              color={color} 
              size={focused ? 26 : 24}
              fill={focused ? color : "none"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="grades"
        options={{
          title: "Notes",
          tabBarIcon: ({ color, focused }) => (
            <PieChart 
              color={color} 
              size={focused ? 26 : 24}
              fill={focused ? color : "none"}
            />
          ),
        }}
      />
    </Tabs>
  );
}
