import * as React from 'react';
import { Text, View, StyleSheet, FlatList, TextInput, TouchableOpacity, SafeAreaView, Platform, ScrollView, Alert } from 'react-native';
import Constants from 'expo-constants';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage'; 
import * as ImagePicker from 'expo-image-picker';


const USER_STORAGE_KEY = '@MagazineApp:user';
const AuthContext = React.createContext();

const EDITIONS_DATA = [
  {
    id: '1',
    title: 'Revista Aventura - Edição Verão',
    date: 'Janeiro 2025',
    teaser: 'Editorial\n\nO calor do verão convida à exploração. Nesta edição, partimos rumo aos destinos menos conhecidos do Brasil, onde a natureza fala mais alto e a aventura é garantida. Prepare sua mochila, escolha seu calçado e venha com a gente descobrir trilhas, cachoeiras e praias secretas que vão mudar sua visão de férias.',
    fullContent: 'Editorial\n\nO calor do verão convida à exploração...'
  },
  {
    id: '2',
    title: 'Tecnologia em Foco - Nº 42',
    date: 'Fevereiro 2025',
    teaser: 'Matéria de Capa: IA no Cotidiano\n\nA inteligência artificial deixou de ser um conceito distante...',
    fullContent: 'Matéria de Capa: IA no Cotidiano\n\nA inteligência artificial deixou de ser um conceito distante...'
  },
  {
    id: '3',
    title: 'Culinária Criativa - Sabores da Estação',
    date: 'Março 2025',
    teaser: 'Sabores que Encantam\n\nNada como cozinhar com ingredientes frescos da estação...',
    fullContent: 'Sabores que Encantam\n\nNada como cozinhar com ingredientes frescos da estação...'
  },
  {
    id: '4',
    title: 'História Desconhecida - Vol. VII',
    date: 'Abril 2025',
    teaser: 'O Império Que Quase Existiu\n\nEm 1824, uma expedição francesa chegou ao norte do Brasil...',
    fullContent: 'O Império Que Quase Existiu\n\nEm 1824, uma expedição francesa chegou ao norte do Brasil...'
  },
  {
    id: '5',
    title: 'Moda & Estilo - Tendências Outono/Inverno',
    date: 'Maio 2025',
    teaser: 'O Retorno dos Clássicos\n\nAs passarelas deste ano apontam para um resgate da elegância atemporal...',
    fullContent: 'O Retorno dos Clássicos\n\nAs passarelas deste ano apontam para um resgate da elegância atemporal...'
  }
];
function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Ionicons name="newspaper-outline" size={64} color="#333" style={styles.pageIcon} />
        <Text style={styles.title}>Revista Digital Semanal</Text>
        <Text style={styles.subtitle}>Bem-vindo à sua fonte de inspiração e conhecimento!</Text>
        <Text style={styles.paragraph}>
          Explore nossas edições, assine para receber conteúdo exclusivo e gerencie seu perfil.
          Navegue pelas abas abaixo para começar.
        </Text>
      </View>
    </SafeAreaView>
  );
}
function EditionsListScreen({ navigation }) {
  const { user } = React.useContext(AuthContext);

  const renderItem = ({ item }) => (
    <View style={styles.editionItem}>
      <Text style={styles.editionTitle}>{item.title}</Text>
      <Text style={styles.editionDate}>{item.date}</Text>
      <Text style={styles.editionDescription}>
        {user.isSubscribed ? item.fullContent : item.teaser}
      </Text>
      {!user.isSubscribed && (
        <TouchableOpacity 
          style={styles.subscribeForItemButton} 
          onPress={() => navigation.navigate('Subscription')}
        >
          <Ionicons name="lock-closed-outline" size={16} color="#fff" />
          <Text style={styles.subscribeForItemButtonText}> Assine para ler completo</Text>
        </TouchableOpacity>
      )}
      {user.isSubscribed && (
        <View style={styles.subscribedBadge}>
          <Ionicons name="checkmark-circle-outline" size={18} color="#28a745" />
          <Text style={styles.subscribedBadgeText}> Conteúdo Completo Desbloqueado</Text>
        </View>
      )}
    </View>
  );
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.containerList}>
        <FlatList
          data={EDITIONS_DATA}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.flatListContent}
          ListHeaderComponent={
            <>
              <Text style={styles.listHeader}>Edições Anteriores</Text>
              {!user.isSubscribed && (
                <TouchableOpacity
                  style={[styles.button, styles.subscribeButton]}
                  onPress={() => navigation.navigate('Subscription')}
                >
                  <Text style={styles.buttonText}>Assine Agora!</Text>
                </TouchableOpacity>
              )}
            </>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};
const formatPhoneNumber = (phoneNumberString) => {
  const cleaned = ('' + phoneNumberString).replace(/\D/g, '');
  const match = cleaned.match(/^(\d{0,2})(\d{0,5})(\d{0,4})$/);
  if (match) {
    let formatted = '';
    if (match[1]) {
      formatted += `(${match[1]}`;
    }
    if (match[1].length === 2 && match[2]) {
      formatted += `) ${match[2]}`;
    } else if (match[2]) {
      formatted += `${match[2]}`;
    }
    if (match[2].length === 5 && match[3]) {
      formatted += `-${match[3]}`;
    } else if (match[3]) {
      formatted += `${match[3]}`;
    }
    return formatted;
  }
  return phoneNumberString;
};
function SubscriptionScreen({ navigation }) {
  const { login } = React.useContext(AuthContext);
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');

  const handleSubscription = async () => {
    if (!name.trim()) {
      Alert.alert('Campo Obrigatório', 'Por favor, preencha o nome.');
      return;
    }
    if (!email.trim() || !validateEmail(email)) {
      Alert.alert('E-mail Inválido', 'Por favor, insira um endereço de e-mail válido.');
      return;
    }
    const justDigitsPhone = phone.replace(/\D/g, '');
    if (phone.trim() && (justDigitsPhone.length < 10 || justDigitsPhone.length > 11)) {
      Alert.alert('Telefone Inválido', 'O telefone deve ter 10 ou 11 dígitos (DDD + Número).');
      return;
    }
    await login(name, email);
    Alert.alert('Assinatura Confirmada', `Bem-vindo, ${name}!\nSua assinatura está ativa e enviaremos novidades para ${email}.`);
    setName('');
    setEmail('');
    setPhone('');
    navigation.navigate('EditionsList');
  };
  const handlePhoneChange = (text) => {
    const formattedPhoneNumber = formatPhoneNumber(text);
    setPhone(formattedPhoneNumber);
  };
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Assinatura da Revista</Text>
        <Text style={styles.subtitle}>Receba edições exclusivas e conteúdo premium!</Text>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nome Completo:</Text>
          <TextInput
            style={styles.input}
            placeholder="Seu nome aqui"
            value={name}
            onChangeText={setName}
            placeholderTextColor="#999"
          />
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>E-mail:</Text>
          <TextInput
            style={styles.input}
            placeholder="seuemail@exemplo.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="#999"
          />
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Telefone (Opcional):</Text>
          <TextInput
            style={styles.input}
            placeholder="(XX) XXXXX-XXXX"
            value={phone}
            onChangeText={handlePhoneChange}
            keyboardType="phone-pad"
            maxLength={15}
            placeholderTextColor="#999"
          />
        </View>
        <TouchableOpacity style={[styles.button, styles.submitButton]} onPress={handleSubscription}>
          <Text style={styles.buttonText}>Confirmar Assinatura</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
function ProfileScreen({ navigation }) { 
  const { user, logout, updateProfileImage } = React.useContext(AuthContext);

  const handleLogOff = () => {
  Alert.alert(
    "Confirmar Log Off", "Você tem certeza?",
    [
      { text: "Cancelar", style: "cancel" },
      { 
        text: "Sair", 
        onPress: async () => {
        await logout();
        navigation.reset({
          index: 0,
          routes: [{ name: 'Início' }],
        });
       }
      }
    ],
  );
};

 const handlePickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permissão necessária', 'Permita o acesso à galeria para escolher uma imagem.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      updateProfileImage(result.assets[0].uri);
    }
  };

  if (!user.isLoggedIn) {
    return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <TouchableOpacity onPress={handlePickImage}>
          {user.profileImage ? (
            <Image
              source={{ uri: user.profileImage }}
              style={{ width: 100, height: 100, borderRadius: 50, marginBottom: 10 }}
            />
          ) : (
            <Ionicons name="person-circle-outline" size={100} color="#333" style={styles.pageIcon} />
          )}
          <Text style={{textAlign: 'center', color: '#007bff', marginBottom: 10}}>Alterar foto</Text>
        </TouchableOpacity>
            style={[styles.button, styles.subscribeButton, {backgroundColor: '#007bff'}]}
            onPress={() => {
              navigation.navigate('Edições', { screen: 'Subscription' });
            }}
          <TouchableOpacity>
            <Text style={styles.buttonText}>Ir para Assinatura</Text>
          </TouchableOpacity>
            </ScrollView>
    </SafeAreaView>
    );
  }
  return (
<SafeAreaView style={styles.safeArea}>
  <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Ionicons name="person-circle-outline" size={80} color="#333" style={styles.pageIcon} />
        <Text style={styles.title}>Minha Conta</Text>
        
        <View style={styles.profileDetailsCard}>
            <View style={styles.profileInfo}>
              <Text style={styles.profileLabel}>Nome:</Text>
              <Text style={styles.profileData}>{user.name}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileLabel}>Email:</Text>
              <Text style={styles.profileData}>{user.email}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileLabel}>Status da Assinatura:</Text>
              <Text style={[styles.profileData, user.isSubscribed ? styles.subscribedText : styles.notSubscribedText]}>
                {user.isSubscribed ? 'Ativa' : 'Inativa'}
              </Text>
            </View>
        </View>
        <TouchableOpacity 
          style={[styles.button, {backgroundColor: '#ff6347', marginTop: 10}]} 
          onPress={() => {
            handleLogOff();
          }}
        >
            <Ionicons name="log-out-outline" size={20} color="#fff" style={{marginRight: 10}}/>
            <Text style={styles.buttonText}>Log Off</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
const EditionsStack = createStackNavigator();
function EditionsStackNavigator() {
  return (
    <EditionsStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#007bff', 
        },
        headerTintColor: '#fff', 
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <EditionsStack.Screen 
        name="EditionsList" 
        component={EditionsListScreen} 
        options={{ title: 'Nossas Edições' }} 
      />
      <EditionsStack.Screen 
        name="Subscription" 
        component={SubscriptionScreen} 
        options={{ title: 'Formulário de Assinatura' }} 
      />
    </EditionsStack.Navigator>
  );
}
const Tab = createBottomTabNavigator();

function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Início') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Edições') {
            iconName = focused ? 'journal' : 'journal-outline';
          } else if (route.name === 'Perfil') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
          }
          return <Ionicons name={iconName} size={focused ? size + 4 : size} color={color} />;
        },
        tabBarActiveTintColor: '#007bff', 
        tabBarInactiveTintColor: 'gray',   
        tabBarShowLabel: false, 
        headerShown: false, 
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          height: Platform.OS === 'ios' ? 90 : 60, 
          paddingBottom: Platform.OS === 'ios' ? 30 : 5, 
        }
      })}
    >
      <Tab.Screen name="Início" component={HomeScreen} />
      <Tab.Screen name="Edições" component={EditionsStackNavigator} />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
const AuthProvider = ({ children }) => {
  const [user, setUser] = React.useState({
    isLoggedIn: false, name: null, email: null, isSubscribed: false,
  });
  const [isLoading, setIsLoading] = React.useState(true);
const updateProfileImage = async (uri) => {
  const updatedUser = { ...user, profileImage: uri };
  setUser(updatedUser);
  await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
};
  React.useEffect(() => {
    const loadUserData = async () => {
      try {
        const storedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);
        if (storedUser !== null) { setUser(JSON.parse(storedUser)); }
      } catch (error) {
        console.error('Falha ao carregar dados do usuário.', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadUserData();
  }, []);
  React.useEffect(() => {
    const loadUserData = async () => {
      try {
        const storedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);
        if (storedUser !== null) {
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        setIsLoading(false);
      }
    };
    loadUserData();
  }, []);
  const login = async (name, email) => {
    const userData = {
      isLoggedIn: true,
      name: name,
      email: email,
      isSubscribed: true, 
    };
    try {
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
       setUser(userData);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
      const newState = {
        isLoggedIn: false, name: null, email: null, isSubscribed: false,
      };
      setUser(newState);
    } catch (error) {
      const newState = {
        isLoggedIn: false, name: null, email: null, isSubscribed: false,
      };
      setUser(newState);
    }
  };
  
  if (isLoading) {
    return <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}><Text>Carregando...</Text></View>;
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfileImage }}>
      {children}
    </AuthContext.Provider>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <MainTabNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}

// Stylesheet //
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f0f4f7', 
    paddingTop: Platform.OS === 'android' ? Constants.statusBarHeight : 0,
  },
  container: { 
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f0f4f7',
  },
  containerList: { 
    flex: 1,
    paddingHorizontal: 15, 
    backgroundColor: '#f0f4f7',
    paddingTop: 10,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f0f4f7',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#555',
    marginBottom: 20,
    textAlign: 'center',
  },
  paragraph: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  pageIcon: {
    marginBottom: 20,
  },
  flatListContent: {
    paddingBottom: 20,
  },
  listHeader: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginVertical: 20,
  },
  editionItem: {
    backgroundColor: '#fff',
    padding: 20,
    marginVertical: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
  },
  editionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007bff',
    marginBottom: 5,
  },
  editionDate: {
    fontSize: 14,
    color: '#777',
    fontStyle: 'italic',
    marginBottom: 10,
  },
  editionDescription: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
    textAlign: 'justify', 
    marginBottom: 10,
  },
  subscribeForItemButton: {
    marginTop: 10,
    backgroundColor: '#dc3545', 
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
  },
  subscribeForItemButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  subscribedBadge: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal:10,
    backgroundColor: '#e6ffed',
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  subscribedBadgeText: {
    color: '#28a745',
    fontSize: 13,
    fontWeight: '600',
  },
  // Estilos do Formulário
  inputGroup: {
    marginBottom: 15,
    width: '100%',
    maxWidth: 400,
  },
  label: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ced4da',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
    color: '#333',
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    minWidth: 200,
    flexDirection: 'row', 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  subscribeButton: {
    backgroundColor: '#28a745', 
    alignSelf: 'center',
    marginBottom: 20,
  },
  submitButton: {
     backgroundColor: '#007bff', 
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  // Estilos do Perfil
  profileDetailsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 380,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 20,
  },
  profileInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  profileLabel: {
    fontSize: 16,
    color: '#555',
    fontWeight: 'bold',
  },
  profileData: {
    fontSize: 16,
    color: '#333',
  },
  subscribedText: {
    color: '#28a745',
    fontWeight: 'bold',
  },
  notSubscribedText: {
    color: '#dc3545',
    fontWeight: 'bold',
  }
});