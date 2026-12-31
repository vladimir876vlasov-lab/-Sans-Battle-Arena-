
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar
} from 'react-native';

const battles = [
  { name: 'Original Sans', icon: '💀', color: '#5265ff' },
  { name: 'Dust Sans', icon: '☠️', color: '#a52a2a' },
  { name: 'Last Breath', icon: '💀', color: '#853bff' },
  { name: 'Killer Sans', icon: '🔪', color: '#bd2222' },
  { name: 'Horror Sans', icon: '🦴', color: '#738b36' },
  { name: 'Cross Sans', icon: '⚔️', color: '#e5a52b' },
  { name: 'Error Sans', icon: '🔴', color: '#d52b55' },
  { name: 'Ink Sans', icon: '🎨', color: '#278cbb' },
  { name: 'Nightmare Sans', icon: '🌑', color: '#6435a0' },
  { name: 'Something New', icon: '👁️', color: '#777777' }
];

export default function App() {
  const [selected, setSelected] = React.useState(null);

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <Text style={styles.logo}>SANS</Text>
      <Text style={styles.title}>BATTLE ARENA</Text>
      <Text style={styles.subtitle}>CHOOSE YOUR OPPONENT</Text>

      {selected ? (
        <View style={styles.selected}>
          <Text style={styles.bigIcon}>{selected.icon}</Text>
          <Text style={styles.selectedTitle}>{selected.name}</Text>
          <Text style={styles.description}>
            Battle selected
          </Text>

          <TouchableOpacity
            style={styles.play}
            onPress={() => setSelected(null)}
          >
            <Text style={styles.playText}>BACK TO MENU</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.grid}>
          {battles.map((battle, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.card,
                { borderColor: battle.color }
              ]}
              onPress={() => setSelected(battle)}
            >
              <Text style={styles.icon}>{battle.icon}</Text>
              <Text style={styles.name}>{battle.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <Text style={styles.footer}>THE UNDERGROUND AWAITS</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#08080e',
    paddingTop: 35,
    paddingHorizontal: 15
  },
  logo: {
    color: '#ffffff',
    fontSize: 43,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 8
  },
  title: {
    color: '#7777ff',
    fontSize: 23,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 4
  },
  subtitle: {
    color: '#888899',
    textAlign: 'center',
    marginTop: 15,
    marginBottom: 20,
    letterSpacing: 2
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20
  },
  card: {
    width: '48%',
    height: 125,
    backgroundColor: '#15151f',
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12
  },
  icon: {
    fontSize: 38,
    marginBottom: 8
  },
  name: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14
  },
  selected: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  bigIcon: {
    fontSize: 85
  },
  selectedTitle: {
    color: 'white',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 15
  },
  description: {
    color: '#888899',
    marginTop: 10
  },
  play: {
    backgroundColor: '#3434a0',
    padding: 18,
    borderRadius: 10,
    marginTop: 30
  },
  playText: {
    color: 'white',
    fontWeight: 'bold'
  },
  footer: {
    color: '#555566',
    textAlign: 'center',
    padding: 12,
    fontSize: 10
  }
});
