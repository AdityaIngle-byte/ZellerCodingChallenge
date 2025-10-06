import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
}

interface UserCardProps {
  item: User;
  _handleUserPress: (user: User) => void;
}

interface Styles {
  userItem: ViewStyle;
  avatar: ViewStyle;
  avatarText: TextStyle;
  userInfo: ViewStyle;
  userName: TextStyle;
  userEmail: TextStyle;
  errorText: TextStyle;
  sectionHeader: ViewStyle;
  sectionHeaderText: TextStyle;
}

const UserCard: React.FC<UserCardProps> = ({ item: user, _handleUserPress }) => {
  return (
    <TouchableOpacity style={styles.userItem} onPress={() => _handleUserPress(user)}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {user.firstName.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>
          {user.firstName} {user.lastName}
        </Text>
        <Text style={styles.userEmail}>{user.email}</Text>
      </View>
    </TouchableOpacity>
  );
};

export default UserCard;

const styles = StyleSheet.create<Styles>({
  errorText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
    color: '#dc3545',
  },
  sectionHeader: {
    backgroundColor: '#e9ecef',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
  },
  sectionHeaderText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#495057',
  },
  userItem: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'purple',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 14,
    color: '#6c757d',
  },
});
