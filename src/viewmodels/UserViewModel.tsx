import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect, useNavigation, NavigationProp } from '@react-navigation/native';
import { Alert } from 'react-native';
import userDB from '../models/database';
import { LIST_CUSTOMERS } from '../services/graphql';
import { useQuery } from '@apollo/client/react';
import { User } from '../models/database';

export interface UIUser extends Omit<User, 'id'> {
  id: string; 
  firstName: string;
  lastName: string;
}

interface SectionData {
  title: string;
  data: UIUser[];
}

interface GraphQLUser {
  id?: string;
  name: string;
  email: string;
  role: string;
}

interface ListCustomersResponse {
  listZellerCustomers?: {
    items?: GraphQLUser[];
  };
}

type RootStackParamList = {
  AddEditUser: { user?: UIUser };
  Search: { allUsers: SectionData[] };
};

type UserViewModelNavigationProp = NavigationProp<RootStackParamList>;

export const useUserViewModel = () => {
  const navigation = useNavigation<UserViewModelNavigationProp>();
  const [users, setUsers] = useState<SectionData[]>([]);
  const [allUsers, setAllUsers] = useState<SectionData[]>([]);
  const [adminUsers, setAdminUsers] = useState<SectionData[]>([]);
  const [managerUsers, setManagerUsers] = useState<SectionData[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const { data: usersData, loading, error } = useQuery<ListCustomersResponse>(LIST_CUSTOMERS);

  // Process users data and group by first letter
  const processUsersData = useCallback((usersList: User[]): SectionData[] => {
    if (!usersList) return [];

    const groupedUsers: { [key: string]: UIUser[] } = {};

    // Group users by first letter of first name
    usersList.forEach((user: User) => {
      if (user?.name) {
        const firstLetter = user.name.charAt(0).toUpperCase();
        if (!groupedUsers[firstLetter]) {
          groupedUsers[firstLetter] = [];
        }
        groupedUsers[firstLetter].push({
          ...user,
          id: user.id || '', // Ensure id is always a string
          firstName: user.name.split(' ')[0] || user.name,
          lastName: user.name.split(' ').slice(1).join(' ') || '',
        });
      }
    });

    // Convert to SectionList format and sort alphabetically
    return Object.keys(groupedUsers)
      .sort()
      .map((letter: string) => ({
        title: letter,
        data: groupedUsers[letter].sort((a: UIUser, b: UIUser) => a.firstName.localeCompare(b.firstName)),
      }));
  }, []);

  // Filter and process users by role
  const processUsersByRole = useCallback((usersList: User[], role: string): SectionData[] => {
    if (!usersList) return [];

    let filteredUsers: User[];
    if (role === 'all') {
      filteredUsers = usersList;
    } else {
      filteredUsers = usersList.filter((user: User) => user.role?.toLowerCase() === role.toLowerCase());
    }

    return processUsersData(filteredUsers);
  }, [processUsersData]);

  const loadUsers = useCallback(async (): Promise<void> => {
    try {
      const response = await userDB.fetchAllUsers();

      if (response.success && response.data) {
        const processedUserData = processUsersData(response.data);

        setUsers(processedUserData);
        setAllUsers(processUsersByRole(response.data, 'all'));
        setAdminUsers(processUsersByRole(response.data, 'admin'));
        setManagerUsers(processUsersByRole(response.data, 'manager'));      
      } else {
        Alert.alert('Error', response.error || 'Failed to load users');
      }
    } catch (error) {
      // Alert.alert('Error', 'Failed to load users');
    }
  }, [processUsersData, processUsersByRole]);

  const insertUserData = useCallback(async (data: GraphQLUser): Promise<void> => {
    try {
      const result = await userDB.insertUser(data);

      if (result.success) {
        loadUsers();
      } else {
        loadUsers();
        // Alert.alert('Error', result.error);
      }
    } catch (error: any) {
      loadUsers();
      Alert.alert('Error', error.error || 'Failed to add user');
    }
  }, [loadUsers]);

  const handleAddUser = useCallback((): void => {
    navigation.navigate('AddEditUser', {});
  }, [navigation]);

  const handleUserPress = useCallback((user: UIUser): void => {
    navigation.navigate('AddEditUser', { user });
  }, [navigation]);

  const handleSearch = useCallback((): void => {
    navigation.navigate('Search', { allUsers });
  }, [navigation, allUsers]);

  useEffect(() => {
    if (!usersData?.listZellerCustomers?.items) return;
    usersData?.listZellerCustomers?.items.forEach((element: GraphQLUser) => {
      insertUserData(element);
    });
  }, [usersData, insertUserData]);

  useFocusEffect(
    useCallback(() => {
      loadUsers();
    }, [loadUsers])
  );

  const onRefresh = async () => {
      setRefreshing(true);
      try {
        loadUsers();
      } catch (error) {
        Alert.alert('Error', 'Failed to load users');
      } 
      finally {
        setRefreshing(false);
      }
  };

  return {
    users,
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
  };
};
