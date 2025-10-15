import React, { useState } from "react";
import { View, ScrollView, RefreshControl, Text } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useRequireAuth } from "@/utils/auth/useAuth";
import useUser from "@/utils/auth/useUser";
import { useThemeStore } from "@/utils/theme";
import { useDailyPlanner } from "@/hooks/useDailyPlanner";
import { format } from "date-fns";

// Import daily planner components
import PlannerHeader from "@/components/daily-planner/PlannerHeader";
import CalendarStrip from "@/components/daily-planner/CalendarStrip";
import EventsSection from "@/components/daily-planner/EventsSection";
import WellnessSection from "@/components/daily-planner/WellnessSection";
import TodoSection from "@/components/daily-planner/TodoSection";
import HabitsSection from "@/components/daily-planner/HabitsSection";
import AffirmationsSection from "@/components/daily-planner/AffirmationsSection";
import UpdateWellnessModal from "@/components/daily-planner/modals/UpdateWellnessModal";

export default function Home() {
  console.log("🏠 Home component rendering...");

  // Ensure user is authenticated
  useRequireAuth();

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { currentTheme: colors } = useThemeStore();
  const { data: user } = useUser();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [wellnessModalVisible, setWellnessModalVisible] = useState(false);
  const [wellnessField, setWellnessField] = useState(null);

  const today = format(selectedDate, "yyyy-MM-dd");
  const userId = user?.id;

  console.log("📅 Home: today =", today, "userId =", userId);

  const {
    todos,
    events,
    habits,
    wellness,
    addHabit,
    toggleHabit,
    deleteHabit,
    updateWellness,
    quickAddWater,
    refetchAll,
  } = useDailyPlanner(userId, today);

  console.log("📊 Home: Data loaded", { todos, events, habits, wellness });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetchAll();
    setRefreshing(false);
  };

  const handleOpenWellnessModal = (field) => {
    setWellnessField(field);
    setWellnessModalVisible(true);
  };

  const handleUpdateWellness = async (value) => {
    await updateWellness({
      wellness_date: today,
      field: wellnessField,
      value,
    });
    setWellnessModalVisible(false);
  };

  // Mock data for demo purposes when API fails
  const mockTodos = todos || [
    { id: '1', title: 'Review project proposal', completed: false, todo_date: today },
    { id: '2', title: 'Team meeting at 2 PM', completed: true, todo_date: today },
    { id: '3', title: 'Finish quarterly report', completed: false, todo_date: today },
    { id: '4', title: 'Gym workout', completed: true, todo_date: today },
  ];

  const mockEvents = events || [
    { id: '1', title: 'Morning Standup', start_time: '09:00', end_time: '09:30', category: 'work' },
    { id: '2', title: 'Client Presentation', start_time: '11:00', end_time: '12:00', category: 'work' },
    { id: '3', title: 'Lunch Break', start_time: '12:30', end_time: '13:30', category: 'personal' },
    { id: '4', title: 'Design Review', start_time: '14:00', end_time: '15:00', category: 'work' },
    { id: '5', title: 'Yoga Class', start_time: '18:00', end_time: '19:00', category: 'health' },
  ];

  const mockHabits = habits || [
    { id: '1', name: 'Morning Meditation', icon: '🧘', color: '#10B981', completed: true },
    { id: '2', name: 'Read 30 Minutes', icon: '📚', color: '#3B82F6', completed: true },
    { id: '3', name: 'Exercise', icon: '💪', color: '#EF4444', completed: false },
    { id: '4', name: 'Drink Water', icon: '💧', color: '#06B6D4', completed: true },
    { id: '5', name: 'Practice Coding', icon: '💻', color: '#8B5CF6', completed: false },
    { id: '6', name: 'Gratitude Journal', icon: '📝', color: '#F59E0B', completed: false },
  ];

  const mockWellness = wellness || {
    water_ml: 1500,
    steps: 7842,
    sleep_hours: 7.5,
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 100,
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header with user greeting and date */}
        <PlannerHeader selectedDate={selectedDate} onRefresh={onRefresh} />

        {/* Calendar Strip */}
        <CalendarStrip
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          events={mockEvents}
        />

        {/* Wellness Section */}
        <WellnessSection
          wellness={mockWellness}
          onOpenModal={handleOpenWellnessModal}
          onQuickAddWater={quickAddWater}
        />

        {/* Today's Events */}
        <EventsSection events={mockEvents} />

        {/* Habits Tracker */}
        <HabitsSection
          habits={mockHabits}
          onHabitToggle={toggleHabit}
          onAddHabit={addHabit}
          onDeleteHabit={deleteHabit}
        />

        {/* Todo List */}
        <TodoSection selectedDate={selectedDate} />

        {/* Daily Affirmations */}
        <AffirmationsSection selectedDate={selectedDate} />
      </ScrollView>

      {/* Update Wellness Modal */}
      <UpdateWellnessModal
        visible={wellnessModalVisible}
        field={wellnessField}
        currentValue={mockWellness?.[wellnessField] || 0}
        onUpdate={handleUpdateWellness}
        onClose={() => setWellnessModalVisible(false)}
      />
    </View>
  );
}
