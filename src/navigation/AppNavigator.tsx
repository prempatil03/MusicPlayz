import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

// Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import LibraryScreen from '../screens/LibraryScreen';
import ExploreScreen from '../screens/ExploreScreen';
import ProfileScreen from '../screens/ProfileScreen';
import PlaylistDetailScreen from '../screens/PlaylistDetailScreen';
import AddPlaylistScreen from '../screens/AddPlaylistScreen';
import EditPlaylistScreen from '../screens/EditPlaylistScreen';
import PublicPlaylistsScreen from '../screens/PublicPlaylistsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import YouTubePlayerScreen from '../screens/YouTubePlayerScreen';

import { RootStackParamList, MainTabParamList } from './types';

// Auth Stack
const AuthStack = createStackNavigator<{ Auth: undefined; Register: undefined }>();
const MainStack = createStackNavigator<RootStackParamList>();
const MainTabs = createBottomTabNavigator<MainTabParamList>();

const AuthStackScreen = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Auth" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
  </AuthStack.Navigator>
);

const MainTabScreen = () => (
  <MainTabs.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: string;
        switch (route.name) {
          case 'Home':
            iconName = focused ? 'home' : 'home-outline';
            break;
          case 'Library':
            iconName = focused ? 'musical-notes' : 'musical-notes-outline';
            break;
          case 'Explore':
            iconName = focused ? 'compass' : 'compass-outline';
            break;
          case 'Profile':
            iconName = focused ? 'person' : 'person-outline';
            break;
          default:
            iconName = 'home-outline';
        }
        return <Ionicons name={iconName as any} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#1DB954',
      tabBarInactiveTintColor: '#888',
      headerShown: false,
    })}
  >
    <MainTabs.Screen name="Home" component={HomeScreen} />
    <MainTabs.Screen name="Library" component={LibraryScreen} />
    <MainTabs.Screen name="Explore" component={ExploreScreen} />
    <MainTabs.Screen name="Profile" component={ProfileScreen} />
  </MainTabs.Navigator>
);

const MainStackScreen = () => (
  <MainStack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: '#121212' },
      headerTintColor: '#fff',
      headerTitleStyle: { fontWeight: '600' },
    }}
  >
    <MainStack.Screen name="Main" component={MainTabScreen} />
    <MainStack.Screen name="PlaylistDetail" component={PlaylistDetailScreen} options={{ title: 'Playlist' }} />
    <MainStack.Screen name="YouTubePlayer" component={YouTubePlayerScreen} options={{ headerShown: false }} />
    <MainStack.Screen name="AddPlaylist" component={AddPlaylistScreen} options={{ title: 'Add Playlist' }} />
    <MainStack.Screen name="EditPlaylist" component={EditPlaylistScreen} options={{ title: 'Edit Playlist' }} />
    <MainStack.Screen name="PublicPlaylists" component={PublicPlaylistsScreen} options={{ title: 'Public Playlists' }} />
    <MainStack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
  </MainStack.Navigator>
);

export const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return null; // Loading screen will be handled at app level
  }

  return (
    <NavigationContainer>
      {user ? <MainStackScreen /> : <AuthStackScreen />}
    </NavigationContainer>
  );
};