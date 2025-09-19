//Janela pra abrir a conta
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Switch,
  Button,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Slider } from '@miblanchard/react-native-slider';
import usuarios from './dados.js';

export default function AberturaContaScreen() {
  const [nome, setNome] = useState('');
  const [idade, setIdade] = useState('');
  const [sexo, setSexo] = useState('Masculino');
  const [escolaridade, setEscolaridade] = useState('Médio');
  const [limite, setLimite] = useState(250);
  const [brasileiro, setBrasileiro] = useState(false);

  function confirmar() {
    if (nome === '' || idade === '') {
      alert('Por favor, preencha nome e idade!');
      return;
    }

    const novoUsuario = {
      nome: nome,
      idade: parseInt(idade),
      sexo: sexo,
      escolaridade: escolaridade,
      limite: limite,
      brasileiro: brasileiro,
    };
    usuarios.push(novoUsuario);
    console.log('Array de usuários atualizado:', usuarios);
    alert(
      'Conta aberta com sucesso!\n\n' +
        'Dados salvos (temporariamente):\n' +
        'Nome: ' +
        nome +
        '\n' +
        'Idade: ' +
        idade
    );
  }
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Abertura de Conta</Text>
      <View style={styles.inputContainer}>
        <Text>Nome:</Text>
        <TextInput style={styles.input} value={nome} onChangeText={setNome} />
      </View>
      <View style={styles.inputContainer}>
        <Text>Idade:</Text>
        <TextInput
          style={styles.input}
          value={idade}
          onChangeText={setIdade}
          keyboardType="numeric"
        />
      </View>
      <View style={styles.inputContainer}>
        <Text>Sexo:</Text>
        <Picker
          style={styles.picker}
          selectedValue={sexo}
          onValueChange={(itemValue) => setSexo(itemValue)}>
          <Picker.Item label="Masculino" value="Masculino" />
          <Picker.Item label="Feminino" value="Feminino" />
        </Picker>
      </View>
      <View style={styles.inputContainer}>
        <Text>Escolaridade:</Text>
        <Picker
          style={styles.picker}
          selectedValue={escolaridade}
          onValueChange={(itemValue) => setEscolaridade(itemValue)}>
          <Picker.Item label="Fundamental" value="Fundamental" />
          <Picker.Item label="Médio" value="Médio" />
          <Picker.Item label="Superior" value="Superior" />
        </Picker>
      </View>
      <View style={styles.inputContainer}>
        <Text>Seu Limite:</Text>
        <Slider
          value={limite}
          onValueChange={(value) => setLimite(value[0])}
          minimumValue={250}
          maximumValue={2000}
          step={50}
        />
        <Text style={styles.limiteText}>R$ {limite.toFixed(2)}</Text>
      </View>
      <View style={styles.switchContainer}>
        <Text>Brasileiro:</Text>
        <Switch value={brasileiro} onValueChange={setBrasileiro} />
      </View>
      <Button title="Confirmar" onPress={confirmar} />
    </ScrollView>
  );
}
// Stylesheet //
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    backgroundColor: '#fff',
  },
  picker: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    backgroundColor: '#fff',
  },
  limiteText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
});
