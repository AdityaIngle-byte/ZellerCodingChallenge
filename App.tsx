import * as React from 'react';
import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ApolloProvider } from '@apollo/client/react';
import client from './src/apolloClient';

// Import screen components with proper typing
import Listing from './src/views/users/Listing';
import AddEditUser from './src/views/users/AddEditUser';
import Search from './src/views/users/Search';

// Define the navigation parameter list type
export type RootStackParamList = {
  Listing: undefined;
  AddEditUser: {
    user?: {
      id: string;
      name: string;
      email: string;
      role: string;
      firstName?: string;
      lastName?: string;
    };
    fromSearchRoute?: boolean;
  };
  Search: {
    allUsers?: any[];
  };
};

// Create the stack navigator with proper typing
const RootStack = createNativeStackNavigator<RootStackParamList>({
  screens: {
    Listing: {
      screen: Listing,
      options: {
        headerShown: false
      }
    },
    AddEditUser: {
      screen: AddEditUser,
    },
    Search: {
      screen: Search,
    },
  },
  screenOptions: {
    headerShown: false
  },
});

const Navigation = createStaticNavigation(RootStack);

export default function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <ApolloProvider client={client}>
        <Navigation />
      </ApolloProvider>
    </SafeAreaProvider>
  );
}