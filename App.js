
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  useWindowDimensions
} from 'react-native';

const battles = [
  { name: 'Original Sans', color: '#5265ff' },
  { name: 'Dust Sans', color: '#a52a2a' },
  { name: 'Last Breath', color: '#853bff' },
  { name: 'Killer Sans', color: '#bd2222' },
  { name: 'Horror Sans', color: '#718b36' },
  { name: 'Cross Sans', color: '#e5a52b' },
  { name: 'Error Sans', color: '#d52b55' },
  { name: 'Ink Sans', color: '#278cbb' },
  { name: 'Nightmare Sans', color: '#6435a0' },
  { name: 'Something New', color: '#777777' }
];

const sprite = [
  '....WWWW....',
  '...WWWWWW...',
  '..WWWWWWWW..',
  '.WWWWWWWWWW.',
  '.WWWWWWWWWW.',
  'WWDDWWWWDDWW',
  'WWDDWWWWDDWW',
  'WWDDWWWWDDWW',
  'WWWWWWWWWWWW',
  '.WWWWWWWWWW.',
  '..WWWWWWWW..',
  '...WWWWWW...',
  '....W..W....',
  '...W....W...'
];

function PixelSans() {
  return (
    <View style={styles.sprite}>
      {sprite.map((line, y) => (
        <View key={y} style={styles.spriteLine}>
          {line.split('').map((pixel, x) => (
            <View
              key={x}
              style={[
                styles.pixel,
                {
                  backgroundColor:
                    pixel === 'W' ? '#eeeeee' :
                    pixel === 'D' ? '#202027' :
                    'transparent'
                }
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

export default function App() {
  const { width, height } = useWindowDimensions();

  const [selected, setSelected] = useState(null);
  const [fighting, setFighting] = useState(false);
  const [hp, setHp] = useState(92);
  const [action, setAction] = useState('');
  const [heart, setHeart] = useState({
    x: 150,
    y: 100
  });

  const startBattle = () => {
    setHp(92);
    setAction('');
    setHeart({
      x: 150,
      y: 100
    });
    setFighting(true);
  };

  const back = () => {
    setFighting(false);
    setSelected(null);
  };

  const chooseAction = (item) => {
    setAction(item);
  };

  if (fighting) {
    return (
      <View style={styles.container}>
        <StatusBar hidden />

        <View style={styles.battleHeader}>
          <Text style={styles.white}>LV 19</Text>
          <Text style={styles.white}>HP {hp}/92</Text>
          <Text style={styles.white}>
            {selected?.name || 'Sans'}
          </Text>
        </View>

        <View style={styles.boss}>
          <PixelSans />
          <Text style={styles.bossName}>
            {selected?.name || 'Sans'}
          </Text>
        </View>

        <View
          style={[
            styles.arena,
            {
              width: Math.min(width - 40, 550),
              height: Math.min(height * 0.32, 190)
            }
          ]}
          onTouchStart={(e) => {
            setHeart({
              x: e.nativeEvent.locationX,
              y: e.nativeEvent.locationY
            });
          }}
          onTouchMove={(e) => {
            setHeart({
              x: e.nativeEvent.locationX,
              y: e.nativeEvent.locationY
            });
          }}
        >
          <View
            style={[
              styles.heart,
              {
                left: heart.x - 8,
                top: heart.y - 8
              }
            ]}
          />

          <Text style={styles.arenaHint}>
            MOVE YOUR SOUL
          </Text>
        </View>

        <View style={styles.actions}>
          {['FIGHT', 'ACT', 'ITEM', 'MERCY'].map(item => (
            <TouchableOpacity
              key={item}
              style={[
                styles.actionButton,
                action === item && styles.activeAction
              ]}
              onPress={() => chooseAction(item)}
            >
              <Text style={styles.actionText}>
                {action === item ? '▶ ' : ''}
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {action !== '' && (
          <Text style={styles.actionInfo}>
            {action} selected
          </Text>
        )}

        <TouchableOpacity
          style={styles.back}
          onPress={back}
        >
          <Text style={styles.white}>BACK TO MENU</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <View style={styles.header}>
        <Text style={styles.logo}>SANS</Text>
        <Text style={styles.title}>BATTLE ARENA</Text>
        <Text style={styles.subtitle}>
          CHOOSE YOUR OPPONENT
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      >
        {battles.map((battle) => (
          <TouchableOpacity
            key={battle.name}
            style={[
              styles.card,
              { borderColor: battle.color },
              selected?.name === battle.name &&
                styles.selectedCard
            ]}
            onPress={() => setSelected(battle)}
          >
            <View style={styles.miniSprite}>
              <PixelSans />
            </View>

            <Text style={styles.name}>
              {battle.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.bottom}>
        <TouchableOpacity
          style={[
            styles.startButton,
            !selected && styles.disabled
          ]}
          disabled={!selected}
          onPress={startBattle}
        >
          <Text style={styles.startText}>
            {selected ? 'START BATTLE' : 'SELECT A SANS'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#08080e',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 8
  },

  header: {
    alignItems: 'center',
    paddingVertical: 8
  },

  logo: {
    color: '#ffffff',
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 8
  },

  title: {
    color: '#7777ff',
    fontSize: 21,
    fontWeight: 'bold',
    letterSpacing: 3
  },

  subtitle: {
    color: '#888899',
    fontSize: 11,
    marginTop: 8,
    letterSpacing: 2
  },

  scroll: {
    width: '100%',
    flex: 1
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 10
  },

  card: {
    width: '30%',
    minWidth: 105,
    height: 115,
    backgroundColor: '#15151f',
    borderWidth: 2,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 5
  },

  selectedCard: {
    backgroundColor: '#29294a',
    borderWidth: 3
  },

  miniSprite: {
    transform: [{ scale: 0.65 }],
    height: 55,
    alignItems: 'center',
    justifyContent: 'center'
  },

  name: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 3
  },

  bottom: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 8
  },

  startButton: {
    width: '85%',
    maxWidth: 400,
    backgroundColor: '#e6b52e',
    paddingVertical: 15,
    alignItems: 'center',
    borderRadius: 4
  },

  disabled: {
    backgroundColor: '#34344b'
  },

  startText: {
    color: '#08080e',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 2
  },

  sprite: {
    alignItems: 'center',
    justifyContent: 'center'
  },

  spriteLine: {
    flexDirection: 'row'
  },

  pixel: {
    width: 7,
    height: 7
  },

  battleHeader: {
    width: '90%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10
  },

  white: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold'
  },

  boss: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1
  },

  bossName: {
    color: 'white',
    fontSize: 20,
    marginTop: 15,
    fontWeight: 'bold'
  },

  arena: {
    backgroundColor: '#000000',
    borderColor: '#ffffff',
    borderWidth: 3,
    position: 'relative',
    overflow: 'hidden'
  },

  heart: {
    position: 'absolute',
    width: 15,
    height: 15,
    backgroundColor: '#ff2222',
    transform: [{ rotate: '45deg' }],
    zIndex: 5
  },

  arenaHint: {
    color: '#333333',
    position: 'absolute',
    bottom: 5,
    alignSelf: 'center',
    fontSize: 9
  },

  actions: {
    flexDirection: 'row',
    width: '95%',
    justifyContent: 'space-around',
    paddingVertical: 12
  },

  actionButton: {
    borderWidth: 2,
    borderColor: '#e6a52b',
    paddingVertical: 10,
    paddingHorizontal: 10,
    minWidth: '21%',
    alignItems: 'center'
  },

  activeAction: {
    backgroundColor: '#554016'
  },

  actionText: {
    color: '#e6a52b',
    fontWeight: 'bold',
    fontSize: 12
  },

  actionInfo: {
    color: 'white',
    marginBottom: 5
  },

  back: {
    backgroundColor: '#29294a',
    padding: 12,
    marginBottom: 5
  }
});
