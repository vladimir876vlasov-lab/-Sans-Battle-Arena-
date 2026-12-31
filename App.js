
import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, StatusBar, useWindowDimensions
} from 'react-native';

const battles = [
  ['Original Sans', '💀', '#536cff'],
  ['Dust Sans', '☠', '#a52a2a'],
  ['Last Breath', '💀', '#854bff'],
  ['Killer Sans', '☠', '#bd2222'],
  ['Horror Sans', '🦴', '#718b36'],
  ['Cross Sans', '⚔', '#e5a52b'],
  ['Error Sans', '✖', '#d52b55'],
  ['Ink Sans', '🎨', '#278cbb'],
  ['Nightmare Sans', '☠', '#6435a0'],
  ['Something New', '👁', '#777777']
];

const sansSprite = [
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
      {sansSprite.map((line, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {line.split('').map((pixel, x) => (
            <View
              key={x}
              style={{
                width: 7,
                height: 7,
                backgroundColor:
                  pixel === 'W' ? '#eeeeee' :
                  pixel === 'D' ? '#202027' : 'transparent'
              }}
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
  const [action, setAction] = useState('FIGHT');

  const startBattle = () => {
    setHp(92);
    setFighting(true);
  };

  const back = () => {
    setFighting(false);
    setSelected(null);
  };

  if (fighting) {
    return (
      <View style={styles.container}>
        <StatusBar hidden />

        <View style={styles.battleHeader}>
          <Text style={styles.white}>LV 19</Text>
          <Text style={styles.white}>HP {hp}/92</Text>
          <Text style={styles.white}>KR {92 - hp}</Text>
        </View>

        <View style={styles.boss}>
          <PixelSans />
          <Text style={styles.bossName}>
            {selected?.[0] || 'Sans'}
          </Text>
        </View>

        <View
          style={styles.arena}
          onTouchMove={(e) => {
            const x = e.nativeEvent.locationX;
            const y = e.nativeEvent.locationY;
            setHeart({ x, y });
          }}
          onTouchStart={(e) => {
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
                left: heart.x - 7,
                top: heart.y - 7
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
              style={styles.actionButton}
              onPress={() => setAction(item)}
            >
              <Text style={styles.actionText}>
                {action === item ? '▶ ' : ''}
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.back} onPress={back}>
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
        <Text style={styles.subtitle}>CHOOSE YOUR OPPONENT</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      >
        {battles.map((battle, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.card,
              { borderColor: battle[2] },
              selected === battle && styles.selectedCard
            ]}
            onPress={() => setSelected(battle)}
          >
            <Text style={styles.icon}>{battle[1]}</Text>
            <Text style={styles.name}>{battle[0]}</Text>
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

const [heart, setHeart] = [null, null];
