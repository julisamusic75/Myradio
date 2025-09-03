import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  SafeAreaView,
  Platform,
} from 'react-native';
// Usaremos una implementación alternativa para los filtros
import { Modal } from 'react-native';
// Audio will be handled differently for web vs mobile
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import styles from '../styles';

// Import audio for mobile
import { Audio } from 'expo-av';

// Declare window for web audio
declare const window: any;

// --- DATA INTERFACES ---
interface RadioStation {
  id: number;
  name: string;
  url: string;
  location: string;
  category: string;
  created_by_name?: string;
}

interface User {
  id?: number;
  username: string;
  password?: string;
  role: 'admin' | 'user';
}

// --- API CONFIGURATION ---
const API_BASE_URL = Platform.OS === 'web' ? 'http://localhost:3001' : 'http://192.168.0.218:3001';

// --- API FUNCTIONS ---
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    console.log('🌐 Haciendo petición a:', url);
    console.log('⚙️ Opciones:', options);
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    
    console.log('📡 Respuesta recibida:', response.status, response.statusText);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('📦 Datos parseados:', data);
    return data;
  } catch (error) {
    console.error('❌ API request failed:', error);
    throw error;
  }
};

const loadStationsFromAPI = async (): Promise<RadioStation[]> => {
  try {
    console.log('🔄 Intentando cargar estaciones desde API...');
    const response = await apiRequest('/api/stations');
    console.log('✅ Respuesta de la API:', response);
    console.log('📊 Datos recibidos:', response.data);
    return response.data || [];
  } catch (error) {
    console.error('❌ Error loading stations from API:', error);
    return [];
  }
};

const loadCategoriesFromAPI = async (): Promise<{category: string, count: number}[]> => {
  try {
    const response = await apiRequest('/api/categories');
    return response.data || [];
  } catch (error) {
    console.error('Error loading categories from API:', error);
    return [];
  }
};

const addStationToAPI = async (station: Omit<RadioStation, 'id'>): Promise<RadioStation> => {
  try {
    const response = await apiRequest('/api/stations', {
      method: 'POST',
      body: JSON.stringify(station),
    });
    return response.data;
  } catch (error) {
    console.error('Error adding station to API:', error);
    throw error;
  }
};

const deleteStationFromAPI = async (stationId: number): Promise<void> => {
  try {
    await apiRequest(`/api/stations/${stationId}`, {
      method: 'DELETE',
    });
  } catch (error) {
    console.error('Error deleting station from API:', error);
    throw error;
  }
};

// --- AUTHENTICATION FUNCTIONS ---
const registerUser = async (username: string, password: string, role: 'admin' | 'user' = 'user'): Promise<User> => {
  try {
    const response = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, role }),
    });
    return response.data;
  } catch (error) {
    console.error('Error registering user:', error);
    throw error;
  }
};

const loginUser = async (username: string, password: string): Promise<User> => {
  try {
    const response = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    return response.data;
  } catch (error) {
    console.error('Error logging in user:', error);
    throw error;
  }
};

const getUsersFromAPI = async (): Promise<User[]> => {
  try {
    const response = await apiRequest('/api/users');
    return response.data;
  } catch (error) {
    console.error('Error loading users from API:', error);
    throw error;
  }
};

const updateUserFromAPI = async (userId: number, userData: { username: string; role: 'admin' | 'user' }): Promise<void> => {
  try {
    await apiRequest(`/api/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  } catch (error) {
    console.error('Error updating user from API:', error);
    throw error;
  }
};

const deleteUserFromAPI = async (userId: number): Promise<void> => {
  try {
    console.log('🌐 Making DELETE request to:', `/api/users/${userId}`);
    const response = await apiRequest(`/api/users/${userId}`, {
      method: 'DELETE',
    });
    console.log('✅ Delete user API response:', response);
  } catch (error) {
    console.error('❌ Error deleting user from API:', error);
    throw error;
  }
};

// --- HYBRID STORAGE SYSTEM ---
let db: any = null;

const initDB = async () => {
  if (Platform.OS === 'web') {
    // Web: Use AsyncStorage
    console.log('Using AsyncStorage for web');
    return;
  } else {
    // Mobile: Use expo-sqlite
    console.log('SQLite not available in this version');
    // TODO: Implement proper SQLite initialization for mobile
  }
};

// Storage functions that work on both platforms
const saveUsers = async (users: User[]) => {
  try {
    console.log('Saving users to AsyncStorage:', users);
    const usersJson = JSON.stringify(users);
    console.log('Users JSON to save:', usersJson);
    
    await AsyncStorage.setItem('users', usersJson);
    
    // Verify the save worked
    const savedUsers = await AsyncStorage.getItem('users');
    console.log('Verification - saved users from AsyncStorage:', savedUsers);
    
    console.log('Users saved successfully');
  } catch (error) {
    console.error('Error saving users:', error);
    throw error;
  }
};

const loadUsers = async (): Promise<User[]> => {
  try {
    console.log('Loading users from AsyncStorage...');
    const usersData = await AsyncStorage.getItem('users');
    console.log('Raw users data from AsyncStorage:', usersData);
    
    if (!usersData) {
      console.log('No users data found in AsyncStorage');
      return [];
    }
    
    const parsedUsers = JSON.parse(usersData);
    console.log('Parsed users:', parsedUsers);
    
    if (!Array.isArray(parsedUsers)) {
      console.error('Parsed users is not an array:', typeof parsedUsers);
      return [];
    }
    
    return parsedUsers;
  } catch (error) {
    console.error('Error loading users:', error);
    return [];
  }
};

const saveStations = async (stations: RadioStation[]) => {
  await AsyncStorage.setItem('stations', JSON.stringify(stations));
};

const loadStations = async (): Promise<RadioStation[]> => {
  const stationsData = await AsyncStorage.getItem('stations');
  return stationsData ? JSON.parse(stationsData) : [];
};

// --- HYBRID STORE UTILS ---
const useHybridStore = (key: string, defaultValue: any) => {
  const [value, setValue] = useState(defaultValue);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadValue();
  }, []);

  const loadValue = async () => {
    try {
      let storedValue;
      if (Platform.OS === 'web') {
        // Web: Use AsyncStorage
        storedValue = await AsyncStorage.getItem(key);
      } else {
        // Mobile: Use SecureStore
        storedValue = await SecureStore.getItemAsync(key);
      }
      
      if (storedValue) {
        setValue(JSON.parse(storedValue));
      }
    } catch (error) {
      console.error('Error loading from store:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveValue = async (newValue: any) => {
    try {
      if (Platform.OS === 'web') {
        // Web: Use AsyncStorage
        await AsyncStorage.setItem(key, JSON.stringify(newValue));
      } else {
        // Mobile: Use SecureStore
        await SecureStore.setItemAsync(key, JSON.stringify(newValue));
      }
      setValue(newValue);
    } catch (error) {
      console.error('Error saving to store:', error);
    }
  };

  return [value, saveValue, isLoading];
};

// --- COMPONENTS ---

// Authentication Form Component


// User Modal Component
interface UserModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (user: { id?: number; username: string; role: 'admin' | 'user' }) => void;
  userToEdit?: User | null;
}

const UserModal: React.FC<UserModalProps> = ({ isVisible, onClose, onSave, userToEdit }) => {
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<'admin' | 'user'>('user');

  useEffect(() => {
    if (userToEdit) {
      setUsername(userToEdit.username);
      setRole(userToEdit.role);
    } else {
      setUsername('');
      setRole('user');
    }
  }, [userToEdit, isVisible]);

  const handleSubmit = () => {
    if (!username.trim()) return;
    
    onSave({ id: userToEdit?.id, username, role });
    onClose();
  };

  if (!isVisible) return null;

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>
          {userToEdit ? 'Edit User' : 'Add New User'}
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          placeholderTextColor="#b3b3b3"
          autoCapitalize="none"
        />
        <View style={styles.roleSelector}>
          <Text style={styles.roleLabel}>Role:</Text>
          <View style={styles.roleOptions}>
            <TouchableOpacity
              style={[styles.roleOption, role === 'admin' && styles.roleOptionActive]}
              onPress={() => setRole('admin')}
            >
              <Text style={[styles.roleOptionText, role === 'admin' && styles.roleOptionTextActive]}>
                Admin
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.roleOption, role === 'user' && styles.roleOptionActive]}
              onPress={() => setRole('user')}
            >
              <Text style={[styles.roleOptionText, role === 'user' && styles.roleOptionTextActive]}>
                User
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.formActions}>
          <TouchableOpacity style={styles.secondaryButton} onPress={onClose}>
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryButton} onPress={handleSubmit}>
            <Text style={styles.buttonText}>
              {userToEdit ? 'Save Changes' : 'Add User'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// Station Modal Component
interface StationModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (station: Omit<RadioStation, 'id'> & { id?: number }) => void;
  stationToEdit?: RadioStation | null;
}

const StationModal: React.FC<StationModalProps> = ({ isVisible, onClose, onSave, stationToEdit }) => {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    if (stationToEdit) {
      setName(stationToEdit.name);
      setUrl(stationToEdit.url);
      setLocation(stationToEdit.location);
      setCategory(stationToEdit.category);
    } else {
      setName('');
      setUrl('');
      setLocation('');
      setCategory('');
    }
  }, [stationToEdit, isVisible]);

  const handleSubmit = () => {
    if (!name.trim() || !url.trim() || !location.trim() || !category.trim()) return;
    
    onSave({ id: stationToEdit?.id, name, url, location, category });
    onClose();
  };

  if (!isVisible) return null;

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>
          {stationToEdit ? 'Edit Station' : 'Add New Station'}
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Station Name"
          value={name}
          onChangeText={setName}
          placeholderTextColor="#b3b3b3"
        />
        <TextInput
          style={styles.input}
          placeholder="Stream URL"
          value={url}
          onChangeText={setUrl}
          placeholderTextColor="#b3b3b3"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Location (e.g., USA)"
          value={location}
          onChangeText={setLocation}
          placeholderTextColor="#b3b3b3"
        />
        <TextInput
          style={styles.input}
          placeholder="Category (e.g., Indie)"
          value={category}
          onChangeText={setCategory}
          placeholderTextColor="#b3b3b3"
        />
        <View style={styles.formActions}>
          <TouchableOpacity style={styles.secondaryButton} onPress={onClose}>
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryButton} onPress={handleSubmit}>
            <Text style={styles.buttonText}>
              {stationToEdit ? 'Save Changes' : 'Add Station'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// User Management Component
interface UserManagementProps {
  currentUser: User;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

const UserManagement: React.FC<UserManagementProps> = ({ currentUser, users, setUsers }) => {
  const [userModalVisible, setUserModalVisible] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);

  const handleSaveUser = async (userData: { id?: number; username: string; role: 'admin' | 'user' }) => {
    try {
      if (userData.id) {
        // Editing existing user
        await updateUserFromAPI(userData.id, { username: userData.username, role: userData.role });
        setUsers(prev => prev.map(u => u.id === userData.id ? { ...u, username: userData.username, role: userData.role } : u));
        Alert.alert('✅ Success', 'User updated successfully');
      } else {
        // Adding new user
        const newUser = await registerUser(userData.username, 'defaultpassword', userData.role);
        setUsers(prev => [...prev, newUser]);
        Alert.alert('✅ Success', 'User created successfully');
      }
    } catch (error: any) {
      console.error('Error saving user:', error);
      Alert.alert('❌ Error', error.message || 'Failed to save user');
    }
  };

  const handleDeleteUser = (userId: number) => {
    console.log('🗑️ handleDeleteUser called with userId:', userId);
    const userToDelete = users.find(user => user.id === userId);
    const userName = userToDelete?.username || 'this user';
    console.log('👤 User to delete:', userToDelete);
    
    Alert.alert(
      "⚠️ Delete User",
      `Are you sure you want to delete "${userName}"?\n\nThis action cannot be undone.`,
      [
        { 
          text: "Cancel", 
          style: "cancel",
          onPress: () => console.log('❌ Delete cancelled')
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            console.log('🚀 Starting user deletion process...');
            try {
              console.log('📡 Calling deleteUserFromAPI with userId:', userId);
              await deleteUserFromAPI(userId);
              console.log('✅ User deleted from API successfully');
              setUsers(prev => prev.filter(u => u.id !== userId));
              console.log('🔄 Users list updated');
              Alert.alert('✅ Success', 'User deleted successfully');
            } catch (error: any) {
              console.error('❌ Error deleting user:', error);
              console.error('❌ Error details:', error.message);
              Alert.alert('❌ Error', error.message || 'Failed to delete user');
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.userManagementContainer}>
      <View style={styles.userManagementHeader}>
        <Text style={styles.userManagementTitle}>User Management</Text>
        <TouchableOpacity
          style={styles.addUserButton}
          onPress={() => setUserModalVisible(true)}
        >
          <Text style={styles.buttonText}>+ Add User</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView style={styles.userList}>
        {users.map(user => {
          console.log('👤 Rendering user:', user, 'Current user:', currentUser);
          return (
          <View key={user.id} style={styles.userItem}>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.username}</Text>
              <Text style={styles.userRole}>{user.role}</Text>
            </View>
            <View style={styles.userControls}>
              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => {
                  setUserToEdit(user);
                  setUserModalVisible(true);
                }}
              >
                <Ionicons name="create-outline" size={20} color="#ffffff" />
              </TouchableOpacity>
              {user.id !== currentUser.id ? (
                <TouchableOpacity
                  style={styles.controlButton}
                  onPress={() => {
                    console.log('🗑️ Delete button pressed for user:', user);
                    handleDeleteUser(user.id!);
                  }}
                >
                  <Ionicons name="trash-outline" size={20} color="#ffffff" />
                </TouchableOpacity>
              ) : (
                <View style={styles.controlButton}>
                  <Text style={styles.buttonText}>You</Text>
                </View>
              )}
            </View>
          </View>
          );
        })}
      </ScrollView>

      <UserModal
        isVisible={userModalVisible}
        onClose={() => {
          setUserModalVisible(false);
          setUserToEdit(null);
        }}
        onSave={handleSaveUser}
        userToEdit={userToEdit}
      />
    </View>
  );
};

// Main Radio Player Component
interface RadioPlayerProps {
  currentUser: User;
  onLogout: () => void;
  stations: RadioStation[];
  setStations: React.Dispatch<React.SetStateAction<RadioStation[]>>;
  onResetData: () => void;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

const RadioPlayer: React.FC<RadioPlayerProps> = ({ currentUser, onLogout, stations, setStations, onResetData, users, setUsers }) => {
  const [currentStation, setCurrentStation] = useState<RadioStation | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.8);
  
  // Update volume for mobile audio
  const updateVolume = async (newVolume: number) => {
    setVolume(newVolume);
    if (Platform.OS === 'web') {
      const audio = window.currentAudio;
      if (audio) {
        audio.volume = newVolume;
      }
    } else if (sound) {
      try {
        await sound.setVolumeAsync(newVolume);
      } catch (error) {
        console.error('Error updating volume:', error);
      }
    }
  };
  const [modalVisible, setModalVisible] = useState(false);
  const [stationToEdit, setStationToEdit] = useState<RadioStation | null>(null);
  const [filters, setFilters] = useState<{ location: string; category: string }>({ location: "all", category: "all" });
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [showUserManagement, setShowUserManagement] = useState(false);
  
  // Audio state for mobile
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  
  // Cleanup sound on unmount
  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  const handleStationSelect = async (station: RadioStation) => {
    if (currentStation?.id === station.id) {
      // Toggle play/pause
      if (Platform.OS === 'web') {
        setIsPlaying(!isPlaying);
      } else {
        await handlePlayPause();
      }
    } else {
      setCurrentStation(station);
      await playStation(station);
    }
  };

  const handlePlayPause = async () => {
    if (!currentStation) return;
    
    if (Platform.OS === 'web') {
      try {
        const audio = window.currentAudio;
        if (audio) {
          if (isPlaying) {
            audio.pause();
            console.log('⏸️ Audio pausado desde botón');
          } else {
            try {
              await audio.play();
              console.log('▶️ Audio reanudado desde botón');
            } catch (playError: any) {
              console.error('❌ Error al reanudar:', playError);
              if (playError.name === 'NotAllowedError') {
                Alert.alert(
                  'Interacción requerida', 
                  'Haz clic en el botón de reproducir para escuchar la estación.'
                );
              }
            }
          }
        } else {
          // Si no hay audio cargado, intentar cargar la estación actual
          await playStation(currentStation);
        }
      } catch (error) {
        console.error('❌ Error en play/pause web:', error);
      }
      return;
    }
    
    try {
      if (isPlaying) {
        await sound?.pauseAsync();
        setIsPlaying(false);
      } else {
        await sound?.playAsync();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error toggling play/pause:', error);
    }
  };

  const playStation = async (station: RadioStation) => {
    if (Platform.OS === 'web') {
      try {
        console.log('🎵 Intentando reproducir en web:', station.url);
        
        // Detener audio anterior si existe
        if (window.currentAudio) {
          window.currentAudio.pause();
          window.currentAudio = null;
        }
        
        // Crear elemento de audio HTML5 para web
        const audio = new (window as any).Audio(station.url);
        audio.volume = volume;
        audio.crossOrigin = 'anonymous';
        audio.preload = 'auto';
        
        // Event listeners
        audio.addEventListener('loadstart', () => {
          console.log('🔄 Cargando audio...');
        });
        
        audio.addEventListener('canplay', () => {
          console.log('✅ Audio listo para reproducir');
        });
        
        audio.addEventListener('play', () => {
          console.log('▶️ Reproduciendo audio');
          setIsPlaying(true);
        });
        
        audio.addEventListener('pause', () => {
          console.log('⏸️ Audio pausado');
          setIsPlaying(false);
        });
        
        audio.addEventListener('error', (e: any) => {
          console.error('❌ Error de audio:', e);
          console.error('❌ Error details:', e.target?.error);
          console.error('❌ Audio src:', e.target?.src);
          console.error('❌ Error code:', e.target?.error?.code);
          console.error('❌ Error message:', e.target?.error?.message);
          setIsPlaying(false);
        });
        
        // Guardar referencia antes de intentar reproducir
        window.currentAudio = audio;
        
        // Intentar reproducir
        try {
          await audio.play();
          console.log('✅ Audio iniciado exitosamente');
        } catch (playError: any) {
          console.error('❌ Error al iniciar reproducción:', playError);
          if (playError.name === 'NotAllowedError') {
            Alert.alert(
              'Interacción requerida', 
              'Haz clic en el botón de reproducir para escuchar la estación. Los navegadores requieren interacción del usuario para reproducir audio.'
            );
          } else {
            Alert.alert('Error', `No se pudo reproducir esta estación: ${playError.message}`);
          }
          setIsPlaying(false);
        }
        
      } catch (error) {
        console.error('❌ Error reproduciendo en web:', error);
        Alert.alert('Error', 'No se pudo reproducir esta estación. Intenta con otra.');
        setIsPlaying(false);
      }
      return;
    }
    
    try {
      // Stop current sound if playing
      if (sound) {
        await sound.unloadAsync();
      }
      
      // Create new sound
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: station.url },
        { shouldPlay: true, volume: volume }
      );
      
      setSound(newSound);
      setIsPlaying(true);
      
      // Set up status update listener
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded) {
          setIsPlaying(status.isPlaying);
        }
      });
      
    } catch (error) {
      console.error('Error playing station:', error);
      Alert.alert('Error', 'Could not play this station. Please try another one.');
    }
  };

  const handleSaveStation = async (stationData: Omit<RadioStation, 'id'> & { id?: number }) => {
    try {
      if (stationData.id) {
        // Editing existing station - for now, we'll treat it as adding a new one
        // TODO: Implement PUT endpoint in backend for editing
        const updatedStation = { ...stations.find(s => s.id === stationData.id)!, ...stationData };
        const updatedStations = stations.map(s => s.id === stationData.id ? updatedStation : s);
        setStations(updatedStations);
      } else {
        // Adding new station via API
        const newStation = await addStationToAPI(stationData);
        setStations(prev => [...prev, newStation]);
      }
    } catch (error) {
      console.error('Error saving station:', error);
      Alert.alert('Error', 'Failed to save station. Please try again.');
    }
  };

  const handleDeleteStation = (stationId: number) => {
    // Find the station to show its name in the confirmation
    const stationToDelete = stations.find(station => station.id === stationId);
    const stationName = stationToDelete?.name || 'this station';
    
    Alert.alert(
      "⚠️ Delete Station",
      `Are you sure you want to delete "${stationName}"?\n\nThis action cannot be undone.`,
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
              // If the station being deleted is currently playing
              if (currentStation?.id === stationId) {
                setIsPlaying(false);
                setCurrentStation(null);
                // Stop audio if it's playing
                if (Platform.OS === 'web' && window.currentAudio) {
                  window.currentAudio.pause();
                  window.currentAudio = null;
                }
              }
              
              await deleteStationFromAPI(stationId);
              setStations(prev => prev.filter(s => s.id !== stationId));
              Alert.alert('✅ Success', 'Station deleted successfully');
            } catch (error) {
              console.error('Error deleting station:', error);
              Alert.alert('❌ Error', 'Failed to delete station. Please try again.');
            }
          }
        }
      ]
    );
  };

  const locations = ['all', ...Array.from(new Set(stations.map(s => s.location)))];
  const categories = ['all', ...Array.from(new Set(stations.map(s => s.category)))];

  const filteredStations = stations.filter(station => {
    const locationMatch = filters.location === 'all' || station.location === filters.location;
    const categoryMatch = filters.category === 'all' || station.category === filters.category;
    return locationMatch && categoryMatch;
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Radio Stream</Text>
        <View style={styles.headerUserInfo}>
          <Text style={styles.userInfoText}>
            Welcome, {currentUser.username} ({currentUser.role})
          </Text>
                     {currentUser.role === 'admin' && (
             <>
               <TouchableOpacity
                 style={styles.addStationButton}
                 onPress={() => setModalVisible(true)}
               >
                 <Text style={styles.buttonText}>+ Add Station</Text>
               </TouchableOpacity>
               <TouchableOpacity
                 style={styles.manageUsersButton}
                 onPress={() => setShowUserManagement(true)}
               >
                 <Text style={styles.buttonText}>Manage Users</Text>
               </TouchableOpacity>
               <TouchableOpacity style={styles.resetButton} onPress={onResetData}>
                 <Text style={styles.buttonText}>Reset All Data</Text>
               </TouchableOpacity>
             </>
           )}
           

          <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
            <Text style={styles.buttonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.filters}>
        <View style={styles.filterSelect}>
          <Text style={styles.filterLabel}>Location:</Text>
          <TouchableOpacity 
            style={styles.filterDropdown}
            onPress={() => setLocationModalVisible(true)}
          >
            <Text style={styles.filterDropdownText}>
              {filters.location === 'all' ? 'All Locations' : filters.location}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.filterSelect}>
          <Text style={styles.filterLabel}>Category:</Text>
          <TouchableOpacity 
            style={styles.filterDropdown}
            onPress={() => setCategoryModalVisible(true)}
          >
            <Text style={styles.filterDropdownText}>
              {filters.category === 'all' ? 'All Categories' : filters.category}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={[
          styles.stationList,
          Platform.OS === 'web' && { maxHeight: 400, overflow: 'scroll' }
        ]} 
        showsVerticalScrollIndicator={Platform.OS === 'web'}
        contentContainerStyle={Platform.OS === 'web' ? { paddingBottom: 20 } : undefined}
      >
        {filteredStations.map(station => (
          <TouchableOpacity
            key={station.id}
            style={[
              styles.stationItem,
              currentStation?.id === station.id && isPlaying && styles.stationItemActive
            ]}
            onPress={() => handleStationSelect(station)}
          >
            <View style={styles.stationMainContent}>
              <View style={styles.stationInfo}>
                <Text style={styles.stationName}>{station.name}</Text>
                <Text style={styles.stationMeta}>
                  {station.location} • {station.category}
                </Text>
              </View>
            </View>
            {currentUser.role === 'admin' && (
              <View style={styles.stationControls}>
                <TouchableOpacity
                  style={styles.controlButton}
                  onPress={() => {
                    setStationToEdit(station);
                    setModalVisible(true);
                  }}
                >
                  <Ionicons name="create-outline" size={20} color="#ffffff" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.controlButton}
                  onPress={() => handleDeleteStation(station.id)}
                >
                  <Ionicons name="trash-outline" size={20} color="#ffffff" />
                </TouchableOpacity>
              </View>
            )}
          </TouchableOpacity>
        ))}
        
        {stations.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No Stations Found</Text>
            {currentUser.role === 'admin' && (
              <Text style={styles.emptyStateText}>Tap "+ Add Station" to get started.</Text>
            )}
            {currentUser.role === 'user' && (
              <Text style={styles.emptyStateText}>The administrator has not added any stations yet.</Text>
            )}
          </View>
        )}
      </ScrollView>

      {currentStation && (
        <View style={styles.player}>
          <View style={styles.playerInfo}>
            <Text style={styles.playerStatus}>
              {isPlaying ? 'Now Playing' : 'Paused'}
            </Text>
            <Text style={styles.playerStationName}>{currentStation.name}</Text>
          </View>

          <View style={styles.playerControls}>
            <TouchableOpacity
              style={styles.playPauseButton}
              onPress={handlePlayPause}
            >
              <Ionicons
                name={isPlaying ? "pause" : "play"}
                size={24}
                color="#ffffff"
              />
            </TouchableOpacity>
          </View>

                     <View style={styles.volumeControl}>
             <Ionicons name="volume-medium" size={20} color="#ffffff" />
             <View style={styles.volumeSlider}>
               <TouchableOpacity onPress={() => updateVolume(Math.max(0, volume - 0.1))}>
                 <Text style={styles.volumeText}>-</Text>
               </TouchableOpacity>
               <Text style={styles.volumeText}>{Math.round(volume * 100)}%</Text>
               <TouchableOpacity onPress={() => updateVolume(Math.min(1, volume + 0.1))}>
                 <Text style={styles.volumeText}>+</Text>
               </TouchableOpacity>
             </View>
           </View>
        </View>
      )}

      <StationModal
        isVisible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setStationToEdit(null);
        }}
        onSave={handleSaveStation}
        stationToEdit={stationToEdit}
      />

      {/* Location Filter Modal */}
      <Modal
        visible={locationModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setLocationModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Location</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              {locations.map(loc => (
                <TouchableOpacity
                  key={loc}
                  style={[
                    styles.filterOption,
                    filters.location === loc && styles.filterOptionActive
                  ]}
                  onPress={() => {
                    setFilters(prev => ({ ...prev, location: loc }));
                    setLocationModalVisible(false);
                  }}
                >
                  <Text style={[
                    styles.filterOptionText,
                    filters.location === loc && styles.filterOptionTextActive
                  ]}>
                    {loc === 'all' ? 'All Locations' : loc}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => setLocationModalVisible(false)}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Category Filter Modal */}
      <Modal
        visible={categoryModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Category</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.filterOption,
                    filters.category === cat && styles.filterOptionActive
                  ]}
                  onPress={() => {
                    setFilters(prev => ({ ...prev, category: cat }));
                    setCategoryModalVisible(false);
                  }}
                >
                  <Text style={[
                    styles.filterOptionText,
                    filters.category === cat && styles.filterOptionTextActive
                  ]}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => setCategoryModalVisible(false)}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* User Management Modal */}
      {showUserManagement && (
        <View style={styles.modalOverlay}>
          <View style={styles.userManagementModal}>
            <View style={styles.userManagementModalHeader}>
              <Text style={styles.userManagementModalTitle}>User Management</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowUserManagement(false)}
              >
                <Ionicons name="close" size={24} color="#ffffff" />
              </TouchableOpacity>
            </View>
            <UserManagement
              currentUser={currentUser}
              users={users}
              setUsers={setUsers}
            />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

// Main App Component
export default function App() {
  const [currentUser, setCurrentUser] = useHybridStore('radio_currentUser', null);
  const [isLoading, setIsLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [stations, setStations] = useState<RadioStation[]>([]);

  useEffect(() => {
    initDB();
    loadData();
  }, []);

  const initializeDefaultUsers = async () => {
    try {
      const defaultUsers: User[] = [
        { username: 'Juliopiano', password: 'j1975p0608', role: 'admin' },
        { username: 'Julisamusic', password: 'j1975p0608', role: 'user' },
        { username: 'admin', password: 'admin123', role: 'admin' }
      ];

      // Try to register each default user if they don't exist
      for (const user of defaultUsers) {
        try {
          await registerUser(user.username, user.password, user.role);
          console.log(`✅ Usuario ${user.username} registrado exitosamente`);
        } catch (error: any) {
          if (error.message.includes('ya existe') || error.message.includes('already exists')) {
            console.log(`ℹ️ Usuario ${user.username} ya existe`);
          } else {
            console.error(`❌ Error registrando usuario ${user.username}:`, error);
          }
        }
      }
    } catch (error) {
      console.error('❌ Error inicializando usuarios por defecto:', error);
    }
  };

  const loadData = async () => {
    console.log('🚀 Iniciando carga de datos...');
    try {
      // Initialize default users first
      await initializeDefaultUsers();
      
      // Load users from API instead of local storage
      const loadedUsers = await getUsersFromAPI();
      console.log('👥 Usuarios cargados desde API:', loadedUsers);
      
      const loadedStations = await loadStationsFromAPI();
      console.log('📻 Estaciones cargadas desde API:', loadedStations);
      console.log('📻 Cantidad de estaciones:', loadedStations.length);
      
      setUsers(loadedUsers);
      setStations(loadedStations);
      setIsLoading(false);
      console.log('✅ Carga de datos completada');
    } catch (error) {
      console.error('❌ Error loading data:', error);
      setIsLoading(false);
    }
  };

  const handleResetData = () => {
    Alert.alert(
      "Reset All Data",
      "Are you sure you want to delete all users and stations? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await saveUsers([]); // Use saveUsers
            await saveStations([]); // Use saveStations
            if (Platform.OS === 'web') {
              AsyncStorage.removeItem('radio_currentUser');
            } else {
              SecureStore.deleteItemAsync('radio_currentUser');
            }
            setCurrentUser(null);
            setUsers([]);
            setStations([]);
          }
        }
      ]
    );
  };

  // Add a function to clear current user session
  const clearSession = () => {
    if (Platform.OS === 'web') {
      AsyncStorage.removeItem('radio_currentUser');
    } else {
      SecureStore.deleteItemAsync('radio_currentUser');
    }
    setCurrentUser(null);
  };



  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading Database...</Text>
      </View>
    );
  }

  if (!currentUser) {
    return <AuthForm onLogin={setCurrentUser} users={users} setUsers={setUsers} />;
  }

         return (
         <RadioPlayer
           currentUser={currentUser}
           onLogout={() => setCurrentUser(null)}
           stations={stations}
           setStations={setStations}
           onResetData={handleResetData}
           users={users}
           setUsers={setUsers}
         />
       );
}

// --- AUTHENTICATION COMPONENT ---
interface AuthFormProps {
  onLogin: (user: User) => void;
  users: User[];
  setUsers: (users: User[]) => void;
}

const AuthForm: React.FC<AuthFormProps> = ({ onLogin, users, setUsers }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Username y password son requeridos');
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      if (isLogin) {
        // Login
        const user = await loginUser(username, password);
        onLogin(user);
      } else {
        // Register
        const newUser = await registerUser(username, password);
        setUsers([...users, newUser]);
        Alert.alert('Success', 'Usuario creado exitosamente. Ahora puedes hacer login.');
        setIsLogin(true);
        setUsername('');
        setPassword('');
        setConfirmPassword('');
      }
    } catch (error: any) {
      setError(error.message || 'Error en la autenticación');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.authContainer}>
      <View style={styles.authForm}>
        <Text style={styles.authTitle}>
          {isLogin ? 'Iniciar Sesión' : 'Registrarse'}
        </Text>
        
        <TextInput
          style={styles.authInput}
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          placeholderTextColor="#666666"
          autoCapitalize="none"
        />
        
        <TextInput
          style={styles.authInput}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          placeholderTextColor="#666666"
          secureTextEntry
        />
        
        {!isLogin && (
          <TextInput
            style={styles.authInput}
            placeholder="Confirmar Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholderTextColor="#666666"
            secureTextEntry
          />
        )}
        
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        
        <TouchableOpacity
          style={[styles.authButton, isLoading && styles.authButtonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          <Text style={styles.authButtonText}>
            {isLoading ? 'Cargando...' : (isLogin ? 'Iniciar Sesión' : 'Registrarse')}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.authToggle}
          onPress={() => {
            setIsLogin(!isLogin);
            setError('');
            setUsername('');
            setPassword('');
            setConfirmPassword('');
          }}
        >
          <Text style={styles.authToggleText}>
            {isLogin 
              ? '¿No tienes cuenta? Regístrate' 
              : '¿Ya tienes cuenta? Inicia sesión'
            }
          </Text>
        </TouchableOpacity>
        
        <View style={styles.authInfo}>
          <Text style={styles.authInfoText}>
            Usuarios disponibles:{'\n'}
            • Juliopiano / j1975p0608 (admin){'\n'}
            • Julisamusic / j1975p0608 (user){'\n'}
            • admin / admin123 (admin)
          </Text>
        </View>
      </View>
    </View>
  );
};
