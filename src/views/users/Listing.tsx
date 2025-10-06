import React, { useRef, useState } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  SectionList,
  Text,
  LayoutChangeEvent,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import PagerView from 'react-native-pager-view';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/FontAwesome';
import BaseView from '../../components/BaseView';
import SectionHeader from '../../components/SectionHeader';
import UserCard from '../../components/UserCard';
import { useUserViewModel } from '../../viewmodels/UserViewModel';

interface Tab {
  id: string;
  title: string;
}

interface LayoutDimensions {
  width: number;
  height: number;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
}

const TABS: Tab[] = [
  { id: 'admin', title: 'Admin' },
  { id: 'manager', title: 'Manager' },
];

const Listing = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [dimensions, setDimensions] = useState({ width: 100, height: 20 });
  const buttonWidth = dimensions.width / TABS.length;
  const pagerViewRef = useRef<PagerView>(null);

  const {
    allUsers,
    adminUsers,
    managerUsers,
    loading,
    error,
    handleAddUser,
    handleUserPress,
    handleSearch,
    onRefresh,
    refreshing
  } = useUserViewModel();

  const onTabBarLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setDimensions({ width, height });
  };

  

  const tabBarPositionX = useSharedValue(0);

  const handlePress = (index: number) => {
    setSelectedTab(index);
    pagerViewRef?.current?.setPage(index);
  };

  const onTabPress = (index: number) => {
    tabBarPositionX.value = withTiming(index * buttonWidth, {}, () => {
      runOnJS(handlePress)(index);
    });
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: tabBarPositionX.value }],
    };
  });

  const renderItem = ({ item }: { item: User }) => {
    return <UserCard item={item} _handleUserPress={handleUserPress} />;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="purple"  animating={loading}/>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error loading Users</Text>
      </View>
    );
  }

  return (
    <>
      <BaseView>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View accessibilityRole='tab' style={{ borderWidth: 1, borderRadius: 20, backgroundColor: "purple", justifyContent: "center", flex: 2 }}>
            <Animated.View style={[animatedStyle, { position: "absolute", backgroundColor: "white", borderRadius: 15, marginHorizontal: 5, height: dimensions.height - 10, width: buttonWidth - 10 }]} />
            <View onLayout={onTabBarLayout} style={{ flexDirection: "row" }}>
              {TABS.map((tab, index) => {
                const selectedTextColor = selectedTab === index ? 'purple' : 'white';
                return (
                  <TouchableOpacity
                    key={index}
                    style={[{ flex: 1, paddingVertical: 20, margin: 2, justifyContent: "center", alignItems: "center" }]}
                    onPress={() => onTabPress(index)}
                  >
                    <Text style={{ color: selectedTextColor }}>{tab.title}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
          <TouchableOpacity style={{ marginHorizontal: 20, justifyContent: "center", alignItems: "center" }} onPress={handleSearch} testID="search-button">
            <Icon name="search" size={20} color="purple" />
          </TouchableOpacity>
        </View>
      </BaseView>
      <PagerView ref={pagerViewRef} style={styles.pagerView} initialPage={0}>
        <View key="1">
          <SectionList
            sections={allUsers}
            renderItem={renderItem}
            renderSectionHeader={({ section }) => <SectionHeader title={section.title} />}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            stickySectionHeadersEnabled={true}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['purple']}
                tintColor="purple"
              />
            }
          />
        </View>
        <View key="2">
          <SectionList
            sections={adminUsers}
            renderItem={renderItem}
            renderSectionHeader={({ section }) => <SectionHeader title={section.title} />}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            stickySectionHeadersEnabled={true}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['purple']}
                tintColor="purple"
              />
            }
          />
        </View>
        <View key="3">
          <SectionList
            sections={managerUsers}
            renderItem={renderItem}
            renderSectionHeader={({ section }) => <SectionHeader title={section.title} />}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            stickySectionHeadersEnabled={true}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['purple']}
                tintColor="purple"
              />
            }
          />
        </View>
      </PagerView>
      <View style={styles.safeAreaContainer}>
        <TouchableOpacity onPress={handleAddUser} activeOpacity={0.8} style={{ position: "absolute", right: 20, bottom: 40, height: 50, width: 50, backgroundColor: "purple", borderRadius: 25, justifyContent: "center", alignItems: "center", borderColor: "purple", borderWidth: 0.8 }} testID="add-button">
          <Icon name="plus" size={20} color="white" />
        </TouchableOpacity>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  safeAreaContainer: {
    padding: 10
  },
  pagerView: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    justifyContent:"center",
    alignItems:"center"
  },
  loadingText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
    color: '#666',
  },
  errorText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
    color: '#dc3545',
  },
});

export default Listing;
