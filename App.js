
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, StatusBar, useWindowDimensions
} from 'react-native';

const CHARACTERS = [
  { name: 'Original Sans', color: '#eeeeee', eyes: '#ffffff' },
  { name: 'Dust Sans', color: '#a52a2a', eyes: '#ff4444' },
  { name: 'Last Breath', color: '#854bff', eyes: '#aaffff' },
  { name: 'Killer Sans', color: '#bd2222', eyes: '#ff2222' },
  { name: 'Horror Sans', color: '#718b36', eyes: '#ffcc55' },
  { name: 'Cross Sans', color: '#e5a52b', eyes: '#ffffff' },
  { name: 'Error Sans', color: '#d52b55', eyes: '#ff3333' },
  { name: 'Ink Sans', color: '#278cbb', eyes: '#33ccff' },
  { name: 'Nightmare Sans', color: '#6435a0', eyes: '#aa44ff' },
  { name: 'Something New', color: '#777777', eyes: '#ffffff' }
];

const SPRITE = [
  '.....111111.....',
  '....11111111....',
  '...1111111111...',
  '..111111111111..',
  '.11111111111111.',
  '.11111111111111.',
  '1111111111111111',
  '1111121112111111',
  '1111121112111111',
  '1111111111111111',
  '.11111111111111.',
  '..111111111111..',
  '...1111111111...',
  '....11111111....',
  '.....11..11.....',
  '....11....11....'
];

function PixelCharacter({ character, scale = 1 }) {
  return (
    <View style={{ alignItems: 'center' }}>
      {SPRITE.map((line, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {line.split('').map((pixel, x) => (
            <View
              key={x}
              style={{
                width: 5 * scale,
                height: 5 * scale,
                backgroundColor:
                  pixel === '1' ? character.color : 'transparent'
              }}
            />
          ))}
        </View>
      ))}
      <View style={{
        position: 'absolute',
        top: 35 * scale,
        flexDirection: 'row',
        gap: 18 * scale
      }}>
        <View style={{
          width: 8 * scale,
          height: 5 * scale,
          backgroundColor: character.eyes
        }} />
        <View style={{
          width: 8 * scale,
          height: 5 * scale,
          backgroundColor: character.eyes
        }} />
      </View>
    </View>
  );
}

export default function App() {
  const { width, height } = useWindowDimensions();

  const [screen, setScreen] = useState('menu');
  const [selected, setSelected] = useState(0);
  const [hp, setHp] = useState(92);
  const [bossHP, setBossHP] = useState(100);
  const [phase, setPhase] = useState('player');
  const [message, setMessage] = useState('Your turn.');
  const [heart, setHeart] = useState({ x: 150, y: 100 });
  const [bones, setBones] = useState([]);
  const [volume, setVolume] = useState(70);
  const [muted, setMuted] = useState(false);
  const [command, setCommand] = useState(0);
  const [turn, setTurn] = useState(0);

  const heartRef = useRef(heart);
  const hpRef = useRef(92);
  const arena = useRef({ width: 400, height: 180 });

  const character = CHARACTERS[selected];

  const moveHeart = (dx, dy) => {
    const next = {
      x: Math.max(12, Math.min(arena.current.width - 12, heartRef.current.x + dx)),
      y: Math.max(12, Math.min(arena.current.height - 12, heartRef.current.y + dy))
    };
    heartRef.current = next;
    setHeart(next);
  };

  const startBattle = () => {
    setHp(92);
    hpRef.current = 92;
    setBossHP(100);
    setBones([]);
    setPhase('player');
    setMessage('Your turn. Choose an action.');
    setCommand(0);
    setScreen('battle');
  };

  const attack = () => {
    if (phase !== 'player') return;
    const next = Math.max(0, bossHP - 12);
    setBossHP(next);
    if (next === 0) {
      setPhase('won');
      setMessage('YOU WON!');
      return;
    }
    setMessage('You attacked Sans!');
    setPhase('sans');
  };

  const choose = (index) => {
    if (phase !== 'player') return;
    setCommand(index);

    if (index === 0) {
      attack();
    } else if (index === 1) {
      setMessage('You checked Sans. ATK 1 DEF 1.');
      setPhase('sans');
    } else if (index === 2) {
      const next = Math.min(92, hp + 20);
      setHp(next);
      hpRef.current = next;
      setMessage('You recovered HP!');
      setPhase('sans');
    } else {
      if (bossHP <= 20) {
        setPhase('won');
        setMessage('YOU WON!');
      } else {
        setMessage('You cannot spare Sans yet.');
        setPhase('sans');
      }
    }
  };

  useEffect(() => {
    if (screen !== 'battle' || phase !== 'sans') return;

    let elapsed = 0;
    let spawn = 0;
    let lastDamage = 0;

    const timer = setInterval(() => {
      elapsed += 50;
      spawn += 50;

      if (spawn >= 600) {
        spawn = 0;
        setBones(old => [
          ...old,
          {
            id: Math.random().toString(),
            x: arena.current.width,
            y: Math.random() * Math.max(20, arena.current.height - 55)
          }
        ]);
      }

      setBones(old => old
        .map(b => ({ ...b, x: b.x - 9 }))
        .filter(b => b.x > -25)
      );

      const h = heartRef.current;
      const hit = bones.some(b =>
        Math.abs(b.x - h.x) < 18 &&
        Math.abs(b.y + 25 - h.y) < 28
      );

      if (hit && Date.now() - lastDamage > 800) {
        lastDamage = Date.now();
        setHp(old => {
          const next = Math.max(0, old - 8);
          hpRef.current = next;
          if (next === 0) {
            setPhase('lost');
            setMessage('YOU DIED.');
          }
          return next;
        });
      }

      if (elapsed >= 5500) {
        clearInterval(timer);
        setBones([]);
        setPhase(old => {
          if (old === 'sans') {
            setMessage('Your turn.');
            return 'player';
          }
          return old;
        });
      }
    }, 50);

    return () => clearInterval(timer);
  }, [screen, phase, bones]);

  const menuButton = (label, action) => (
    <TouchableOpacity style={styles.menuButton} onPress={action}>
      <Text style={styles.menuButtonText}>{label}</Text>
    </TouchableOpacity>
  );

  if (screen === 'settings') {
    return (
      <View style={styles.container}>
        <StatusBar hidden />
        <Text style={styles.logo}>SETTINGS</Text>
        <Text style={styles.settingLabel}>MUSIC VOLUME: {volume}%</Text>
        <View style={styles.row}>
          {menuButton('-', () => setVolume(v => Math.max(0, v - 10)))}
          {menuButton('+', () => setVolume(v => Math.min(100, v + 10)))}
        </View>
        {menuButton(muted ? 'UNMUTE' : 'MUTE', () => setMuted(v => !v))}
        <Text style={styles.note}>
          Audio playback will be connected when soundtrack files are added.
        </Text>
        {menuButton('BACK', () => setScreen('menu'))}
      </View>
    );
  }

  if (screen === 'battle') {
    return (
      <View style={styles.container}>
        <StatusBar hidden />

        <View style={styles.top}>
          <Text style={styles.white}>LV 19</Text>
          <Text style={styles.white}>HP {hp}/92</Text>
          <Text style={styles.white}>SANS {bossHP}/100</Text>
        </View>

        <View style={styles.characterArea}>
          <PixelCharacter character={character} scale={2.2} />
          <Text style={styles.white}>{character.name}</Text>
        </View>

        <View
          style={[styles.arena, {
            width: Math.min(width - 35, 650),
            height: Math.min(height * 0.30, 190)
          }]}
          onLayout={e => {
            arena.current = {
              width: e.nativeEvent.layout.width,
              height: e.nativeEvent.layout.height
            };
            const next = {
              x: e.nativeEvent.layout.width / 2,
              y: e.nativeEvent.layout.height / 2
            };
            heartRef.current = next;
            setHeart(next);
          }}
          onTouchStart={e => {
            if (phase === 'sans') {
              const next = {
                x: e.nativeEvent.locationX,
                y: e.nativeEvent.locationY
              };
              heartRef.current = next;
              setHeart(next);
            }
          }}
          onTouchMove={e => {
            if (phase === 'sans') {
              const next = {
                x: e.nativeEvent.locationX,
                y: e.nativeEvent.locationY
              };
              heartRef.current = next;
              setHeart(next);
            }
          }}
        >
          {bones.map(b => (
            <View key={b.id} style={[styles.bone, { left: b.x, top: b.y }]}>
              <View style={styles.boneCap} />
              <View style={styles.boneMiddle} />
              <View style={styles.boneCap} />
            </View>
          ))}

          <View style={[styles.heart, {
            left: heart.x - 7,
            top: heart.y - 7
          }]} />
        </View>

        <Text style={styles.message}>{message}</Text>

        <View style={styles.hpRow}>
          <Text style={styles.white}>HP</Text>
          <View style={styles.hpBack}>
            <View style={[styles.hpFill, { width: `${hp / 92 * 100}%` }]} />
          </View>
          <Text style={styles.white}>{hp}/92</Text>
        </View>

        <View style={styles.controls}>
          <View style={styles.dpad}>
            <View style={styles.dpadRow}>
              <View style={styles.blank} />
              <TouchableOpacity style={styles.direction} onPress={() => moveHeart(0, -18)}>
                <Text style={styles.directionText}>▲</Text>
              </TouchableOpacity>
              <View style={styles.blank} />
            </View>
            <View style={styles.dpadRow}>
              <TouchableOpacity style={styles.direction} onPress={() => moveHeart(-18, 0)}>
                <Text style={styles.directionText}>◀</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.direction} onPress={() => moveHeart(0, 18)}>
                <Text style={styles.directionText}>▼</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.direction} onPress={() => moveHeart(18, 0)}>
                <Text style={styles.directionText}>▶</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.commands}>
            {['FIGHT', 'ACT', 'ITEM', 'MERCY'].map((name, i) => (
              <TouchableOpacity
                key={name}
                disabled={phase !== 'player'}
                style={[styles.command, phase !== 'player' && styles.dim]}
                onPress={() => choose(i)}
              >
                <Text style={styles.commandText}>
                  {command === i ? '▶ ' : ''}{name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {phase === 'sans' && (
          <Text style={styles.hint}>DODGE! USE ARROWS OR TOUCH THE ARENA</Text>
        )}

        {(phase === 'won' || phase === 'lost') &&
          menuButton('BACK TO MENU', () => setScreen('menu'))}

        {phase !== 'won' && phase !== 'lost' &&
          menuButton('EXIT BATTLE', () => setScreen('menu'))}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <Text style={styles.logo}>SANS</Text>
      <Text style={styles.title}>BATTLE ARENA</Text>
      <Text style={styles.subtitle}>SELECT YOUR OPPONENT</Text>

      <ScrollView contentContainerStyle={styles.grid}>
        {CHARACTERS.map((c, i) => (
          <TouchableOpacity
            key={c.name}
            style={[
              styles.card,
              { borderColor: c.color },
              selected === i && styles.selected
            ]}
            onPress={() => setSelected(i)}
          >
            <PixelCharacter character={c} scale={0.8} />
            <Text style={styles.cardName}>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.selectedName}>{character.name}</Text>
      {menuButton('START BATTLE', startBattle)}
      {menuButton('SETTINGS', () => setScreen('settings'))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#08080c',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 5
  },
  logo: {
    color: 'white',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 7
  },
  title: {
    color: '#7777ff',
    fontSize: 19,
    fontWeight: 'bold',
    letterSpacing: 3
  },
  subtitle: {
    color: '#999',
    fontSize: 10,
    marginVertical: 5
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingBottom: 8
  },
  card: {
    width: '29%',
    minWidth: 100,
    height: 94,
    margin: 4,
    backgroundColor: '#15151d',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center'
  },
  selected: {
    backgroundColor: '#33334e',
    borderWidth: 3
  },
  cardName: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 4
  },
  selectedName: {
    color: 'white',
    fontSize: 13
  },
  menuButton: {
    backgroundColor: '#25253a',
    borderWidth: 1,
    borderColor: '#e5ad35',
    padding: 10,
    minWidth: 150,
    alignItems: 'center',
    marginVertical: 3
  },
  menuButtonText: {
    color: '#e5ad35',
    fontWeight: 'bold',
    letterSpacing: 1
  },
  top: {
    width: '95%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 7
  },
  white: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12
  },
  characterArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  arena: {
    backgroundColor: 'black',
    borderWidth: 3,
    borderColor: 'white',
    overflow: 'hidden'
  },
  heart: {
    position: 'absolute',
    width: 14,
    height: 14,
    backgroundColor: '#ff2020',
    transform: [{ rotate: '45deg' }]
  },
  bone: {
    position: 'absolute',
    width: 12,
    height: 48,
    alignItems: 'center'
  },
  boneCap: {
    width: 12,
    height: 10,
    backgroundColor: 'white',
    borderRadius: 4
  },
  boneMiddle: {
    width: 7,
    height: 28,
    backgroundColor: 'white'
  },
  message: {
    color: 'white',
    fontSize: 12,
    padding: 4
  },
  hpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  hpBack: {
    width: 120,
    height: 11,
    backgroundColor: '#501919'
  },
  hpFill: {
    height: 11,
    backgroundColor: '#e5d52d'
  },
  controls: {
    width: '96%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 4
  },
  dpad: {
    alignItems: 'center'
  },
  dpadRow: {
    flexDirection: 'row'
  },
  direction: {
    width: 39,
    height: 34,
    backgroundColor: '#28283b',
    borderWidth: 1,
    borderColor: '#777',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 2
  },
  directionText: {
    color: 'white',
    fontSize: 17
  },
  blank: {
    width: 39,
    height: 34,
    margin: 2
  },
  commands: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    width: '62%',
    gap: 5
  },
  command: {
    width: '47%',
    padding: 9,
    borderWidth: 2,
    borderColor: '#e5ad35',
    alignItems: 'center'
  },
  commandText: {
    color: '#e5ad35',
    fontSize: 11,
    fontWeight: 'bold'
  },
  dim: {
    opacity: 0.35
  },
  hint: {
    color: '#888',
    fontSize: 9
  },
  settingLabel: {
    color: 'white',
    fontSize: 18,
    margin: 15
  },
  row: {
    flexDirection: 'row',
    gap: 12
  },
  note: {
    color: '#888',
    textAlign: 'center',
    padding: 20,
    maxWidth: 300
  }
});
 
