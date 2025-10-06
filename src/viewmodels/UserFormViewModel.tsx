import { useState } from 'react';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Alert } from 'react-native';
import userDB, { UserUpdateData } from '../models/database';
import { RootStackParamList } from '../../App';

// Define the data structure for form submission (database format)
export interface UserFormData {
  name: string;
  email: string;
  role: string;
}



export const useUserFormViewModel = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'AddEditUser'>>();
  const canEdit = route?.params?.user ? true : false;
  const fromSearchRoute = route?.params?.fromSearchRoute ? true : false;

  const [formData, setFormData] = useState({
    firstName: canEdit ? route?.params?.user?.firstName || '' : '',
    lastName: canEdit ? route?.params?.user?.lastName || '' : '',
    email: canEdit ? route?.params?.user?.email || '' : '',
    role: canEdit ? route?.params?.user?.role || 'ADMIN' : 'ADMIN',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof typeof formData, string>>>({});

  const roles = [
    { label: 'Admin', value: 'ADMIN' },
    { label: 'Manager', value: 'MANAGER' },
  ];

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Partial<Record<keyof typeof formData, string>> = {};

    // First Name Validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (formData.firstName.length > 50) {
      newErrors.firstName = 'First name must not exceed 50 characters';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.firstName.trim())) {
      newErrors.firstName = 'First name can only contain letters and spaces';
    }

    // Last Name Validation
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (formData.lastName.length > 50) {
      newErrors.lastName = 'Last name must not exceed 50 characters';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.lastName.trim())) {
      newErrors.lastName = 'Last name can only contain letters and spaces';
    }

    // Email Validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNavigate = () => {
    if (fromSearchRoute) {
      navigation.popToTop();
    } else {
      navigation.goBack();
    }
  };

  const handleSave = async (data: UserFormData) => {
    try {
      let result;
      if (canEdit) {
        result = await userDB.updateUser(route?.params?.user?.id || '', data);
      } else {
        result = await userDB.insertUser(data);
      }

      if (result.success) {
        Alert.alert('Success', result.message);
        handleNavigate();
      } else {
        Alert.alert('Error', result.error || 'Error while saving data please try again later');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error while saving data please try again later';
      Alert.alert('Error', errorMessage);
    }
  };

  const handleSubmit = () => {
    if (validateForm()) {
      handleSave({
        name: formData.firstName + ' ' + formData.lastName,
        email: formData.email,
        role: formData.role
      });
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete User",
      "Are you sure you want to delete this user?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              if (route?.params?.user?.id) {
                const result = await userDB.deleteUser(route.params.user.id);
                if (result.success) {
                  Alert.alert('Success', result.message);
                  handleNavigate();
                } else {
                  Alert.alert('Error', result.error || 'Error while deleting user');
                }
              }
            } catch (error) {
              const errorMessage = error instanceof Error ? error.message : 'Error while deleting user';
              Alert.alert('Error', errorMessage);
            }
          }
        }
      ]
    );
  };

  return {
    formData,
    errors,
    roles,
    canEdit,
    fromSearchRoute,
    handleInputChange,
    handleSubmit,
    handleNavigate,
    handleDelete,
  };
};
