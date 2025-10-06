import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SectionList, ViewStyle, TextStyle } from 'react-native';
import { IconProps } from 'react-native-vector-icons/Icon';
import Icon from 'react-native-vector-icons/FontAwesome';
import BaseView from '../../components/BaseView';
import SectionHeader from '../../components/SectionHeader';
import UserCard from '../../components/UserCard';
import { useSearchViewModel } from '../../viewmodels/SearchViewModel';
import { User } from '../../models/database';

// Define UI User type that includes firstName and lastName
interface UIUser extends User {
  firstName: string;
  lastName: string;
}

// Define section data structure for SectionList
interface SectionData {
  title: string;
  data: UIUser[];
}

interface Styles {
  searchContainer: ViewStyle;
  searchInputContainer: ViewStyle;
  searchIcon: ViewStyle;
  searchInput: TextStyle;
  clearButton: ViewStyle;
  backButton: ViewStyle;
  backButtonText: TextStyle;
}

const Search: React.FC = () => {
  const {
    searchText,
    filteredUsers,
    handleSearch,
    clearSearch,
    cancelSearch,
    handleUserPress,
  } = useSearchViewModel();

  const renderItem = ({ item }: { item: UIUser }) => {
    return <UserCard item={item as any} _handleUserPress={handleUserPress} />;
  };

  return (
    <BaseView>
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Icon name="search" size={20} color="#6c757d" style={styles.searchIcon} />
          <TextInput
            placeholder="Search users..."
            placeholderTextColor="#6c757d"
            style={styles.searchInput}
            value={searchText}
            onChangeText={handleSearch}
            autoFocus={true}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <Icon name="times" size={18} color="#6c757d" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity onPress={cancelSearch} style={styles.backButton}>
          <Text style={styles.backButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
      <SectionList
        sections={filteredUsers as SectionData[]}
        renderItem={renderItem}
        renderSectionHeader={({ section }: { section: SectionData }) => <SectionHeader title={section.title} />}
        keyExtractor={(item: UIUser) => item.id || ''}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={true}
      />
    </BaseView>
  );
};

export default Search;

const styles = StyleSheet.create<Styles>({
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderRadius: 10,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#212529',
    paddingVertical: 0,
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  backButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
  },
  backButtonText: {
    fontSize: 14,
    color: '#495057',
    fontWeight: '500',
  },
});
