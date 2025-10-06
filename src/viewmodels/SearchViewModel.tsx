import { useState, useEffect, useCallback } from 'react';
import { useNavigation, useRoute, NavigationProp, RouteProp } from '@react-navigation/native';
import { User } from '../models/database';

interface UIUser extends Omit<User, 'id'> {
  id: string; 
  firstName: string;
  lastName: string;
}

interface SectionData {
  title: string;
  data: UIUser[];
}

// Define navigation param list type
type RootStackParamList = {
  Search: { allUsers: SectionData[] };
  AddEditUser: { user?: UIUser; fromSearchRoute?: boolean };
};

// Define navigation and route types
type SearchScreenNavigationProp = NavigationProp<RootStackParamList, 'Search'>;
type SearchScreenRouteProp = RouteProp<RootStackParamList, 'Search'>;

export const useSearchViewModel = () => {
  const navigation = useNavigation<SearchScreenNavigationProp>();
  const route = useRoute<SearchScreenRouteProp>();

  const [searchText, setSearchText] = useState<string>('');
  const [allUsers, setAllUsers] = useState<SectionData[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<SectionData[]>([]);

  const filterUsers = useCallback((users: SectionData[], searchQuery: string): SectionData[] => {
    if (!searchQuery || searchQuery.trim() === '') {
      return users;
    }

    const query = searchQuery.toLowerCase().trim();

    return users
      .map((section: SectionData) => {
        const filteredData = section.data.filter((user: UIUser) => {
          const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
          const firstName = user.firstName?.toLowerCase() || '';
          const lastName = user.lastName?.toLowerCase() || '';
          const email = user.email?.toLowerCase() || '';

          return (
            fullName.includes(query) ||
            firstName.includes(query) ||
            lastName.includes(query) ||
            email.includes(query)
          );
        });

        return filteredData.length > 0 ? { ...section, data: filteredData } : null;
      })
      .filter((section: SectionData | null): section is SectionData => section !== null);
  }, []);

  useEffect(() => {
    if (allUsers && allUsers.length > 0) {
      const filtered = filterUsers(allUsers, searchText);
      setFilteredUsers(filtered);
    }
  }, [searchText, allUsers, filterUsers]);

  useEffect(() => {
    if (route.params?.allUsers && route.params.allUsers.length > 0) {
      setAllUsers(route.params?.allUsers);
      setFilteredUsers(route.params?.allUsers);
    }
  }, [route.params]);

  const handleSearch = (text: string): void => {
    setSearchText(text);
  };

  const clearSearch = (): void => {
    setSearchText('');
  };

  const cancelSearch = (): void => {
    setSearchText('');
    navigation.goBack();
  };

  const handleUserPress = (user: UIUser): void => {
    navigation.navigate('AddEditUser', { user, fromSearchRoute: true });
  };

  return {
    searchText,
    filteredUsers,
    allUsers,
    handleSearch,
    clearSearch,
    cancelSearch,
    handleUserPress,
  };
};
