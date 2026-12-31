
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  useWindowDimensions
} from 'react-native';

const PIXELS = [
  '......WWWW......',
  '.....WWWWWW.....',
  '....WWWWWWWW....',
  '...WWWWWWWWWW...',
  '..WWWWWWWWWWWW..',
  '.WWWWWWWWWWWWWW.',
  '.WWWWBBWWBBWWWW.',
  '.WWWWBBWWBBWWWW.',
  '.WWWWWWWWWWWWWW.',
  '..WWWWWWWWWWWW..',
  '...WWWWWWWWWW...',
  '....WWWWWWWW....',
  '.....WWWWWW.....',
  '......WWWW......',
  '.....W....W.....',
  '....WW....WW....'
];

const BATTLES = [
  { name: 'Original Sans', color: '#ffffff' },
  { name: 'Dust Sans', color: '#a52a2a' },
  { name: 'Last Breath', color: '#854bff' },
  { name: 'Killer Sans', color: '#bd2222' },
  { name: 'Horror Sans', color: '#718b36' },
  { name: 'Cross Sans', color: '#e5a52b' },
  { name: 'Error Sans', color: '#d52b55' },
  { name: 'Ink Sans', color: '#278cbb' },
  { name: 'Nightmare Sans', color: '#6435a0' },
  { name: 'Something New', color: '#777777' }
];

function PixelSans() {
  return (
    <View style={styles.pixelCharacter}>
      {PIXELS.map((line, y) => (
        <View key={y} style={styles.pixelLine}>
          {line.split('').map((pixel, x) => (
            <View
              key={x}
              style={[
                styles.pixel,
                {
                  backgroundColor:
                    pixel === 'W' ? '#eeeeee' :
                    pixel === 'B' ? '#17171d' :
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

function Bone({ bone }) {
  return (
    <View
      style={[
        styles.bone,
        {
          left: bone.x,
          top: bone.y
        }
      ]}
    >
      <View style={styles.boneEnd} />
      <View style={styles.boneMiddle} />
      <View style={styles.boneEnd} />
    </View>
  );
}

export default function App() {
  const { width, height } = useWindowDimensions();

  const [selected, setSelected] = useState(BATTLES[0]);
  const [screen, setScreen] = useState('menu');

  const [playerHP, setPlayerHP] = useState(92);
  const [bossHP, setBossHP] = useState(100);

  const [phase, setPhase] = useState('player');
  const [message, setMessage] = useState('Your turn.');
  const [bones, setBones] = useState([]);

  const [heart, setHeart] = useState({
    x: 150,
    y: 100
  });

  const [arenaSize, setArenaSize] = useState({
    width: 500,
    height: 190
  });

  const heartRef = useRef(heart);
  const hpRef = useRef(92);
  const invulnerableRef = useRef(0);

  const updateHeart = (x, y) => {
    const next = {
      x: Math.max(12, Math.min(arenaSize.width - 12, x)),
      y: Math.max(12, Math.min(arenaSize.height - 12, y))
    };

    heartRef.current = next;
    setHeart(next);
  };

  const startBattle = () => {
    setPlayerHP(92);
    hpRef.current = 92;

    setBossHP(100);
    setBones([]);

    invulnerableRef.current = 0;

    setHeart({
      x: arenaSize.width / 2,
      y: arenaSize.height / 2
    });

    heartRef.current = {
      x: arenaSize.width / 2,
      y: arenaSize.height / 2
    };

    setPhase('player');
    setMessage('Your turn. Choose an action.');
    setScreen('battle');
  };

  const returnMenu = () => {
    setScreen('menu');
    setPhase('player');
    setBones([]);
  };

  const enemyTurn = () => {
    setBones([]);
    setPhase('sans');
    setMessage('SANS IS ATTACKING! DODGE!');
  };

  const performAction = (action) => {
    if (phase !== 'player') return;

    if (action === 'FIGHT') {
      const damage = 12;
      const next = Math.max(0, bossHP - damage);

      setBossHP(next);

      if (next <= 0) {
        setPhase('won');
        setMessage('YOU WON!');
        return;
      }

      setMessage(`You attacked! ${damage} damage.`);
      enemyTurn();
      return;
    }

    if (action === 'ACT') {
      setMessage('You checked Sans. He looks bored.');
      enemyTurn();
      return;
    }

    if (action === 'ITEM') {
      const next = Math.min(92, playerHP + 20);
      setPlayerHP(next);
      hpRef.current = next;

      setMessage('You recovered 20 HP!');
      enemyTurn();
      return;
    }

    if (action === 'MERCY') {
      if (bossHP <= 20) {
        setPhase('won');
        setMessage('Sans spared you. YOU WON!');
      } else {
        setMessage('You cannot spare Sans yet!');
        enemyTurn();
      }
    }
  };

  useEffect(() => {
    if (screen !== 'battle' || phase !== 'sans') {
      return;
    }

    let elapsed = 0;
    let spawnTime = 0;

    const timer = setInterval(() => {
      elapsed += 50;
      spawnTime += 50;

      setBones(previous => {
        let next = previous
          .map(bone => ({
            ...bone,
            x: bone.x - 12
          }))
          .filter(bone => bone.x > -30);

        if (spawnTime >= 650) {
          spawnTime = 0;

          next.push({
            id: Date.now(),
            x: arenaSize.width + 10,
            y: 15 + Math.random() *
              Math.max(1, arenaSize.height - 65)
          });
        }

        return next;
      });

      if (Date.now() > invulnerableRef.current) {
        setBones(currentBones => {
          const collision = currentBones.some(bone => {
            const h = heartRef.current;

            return (
              bone.x < h.x + 12 &&
              bone.x + 14 > h.x - 12 &&
              bone.y < h.y + 12 &&
              bone.y + 50 > h.y - 12
            );
          });

          if (collision) {
            invulnerableRef.current = Date.now() + 700;

            setPlayerHP(previous => {
              const next = Math.max(0, previous - 8);
              hpRef.current = next;

              if (next <= 0) {
                setPhase('lost');
                setMessage('YOU DIED.');
              }

              return next;
            });
          }

          return currentBones;
        });
      }

      if (elapsed >= 5500) {
        clearInterval(timer);
        setBones([]);
        setPhase(current => {
          if (current === 'sans') {
            setMessage('Your turn. Choose an action.');
            return 'player';
          }
          return current;
        });
      }
    }, 50);

    return () => clearInterval(timer);
  }, [screen, phase, arenaSize]);

  const arenaWidth = Math.min(width - 40, 1050);
  const arenaHeight = Math.min(height * 0.34, 260);

  if (screen === 'battle') {
    return (
      <View style={styles.container}>
        <StatusBar hidden />

        <View style={styles.topBar}>
          <Text style={styles.white}>LV 19</Text>

          <Text style={styles.white}>
            {selected.name}
          </Text>

          <Text style={styles.white}>
            SANS HP: {bossHP}/100
          </Text>
        </View>

        <View style={styles.bossArea}>
          <PixelSans />

          <Text style={styles.bossName}>
            {selected.name}
          </Text>
        </View>

        <View
          style={[
            styles.arena,
            {
              width: arenaWidth,
              height: arenaHeight
            }
          ]}
          onLayout={event => {
            const { width: w, height: h } =
              event.nativeEvent.layout;

            setArenaSize({ width: w, height: h });
          }}
          onTouchStart={event => {
            if (phase === 'sans') {
              updateHeart(
                event.nativeEvent.locationX,
                event.nativeEvent.locationY
              );
            }
          }}
          onTouchMove={event => {
            if (phase === 'sans') {
              updateHeart(
                event.nativeEvent.locationX,
                event.nativeEvent.locationY
              );
            }
          }}
        >
          {bones.map(bone => (
            <Bone key={bone.id} bone={bone} />
          ))}

          <View
            style={[
              styles.heart,
              {
                left: heart.x - 8,
                top: heart.y - 8
              }
            ]}
          />

          {phase !== 'sans' && (
            <Text style={styles.arenaHint}>
              WAIT FOR SANS ATTACK
            </Text>
          )}
        </View>

        <View style={styles.hpArea}>
          <Text style={styles.white}>HP</Text>

          <View style={styles.hpBackground}>
            <View
              style={[
                styles.hpFill,
                { width: `${playerHP / 92 * 100}%` }
              ]}
            />
          </View>

          <Text style={styles.white}>
            {playerHP}/92
          </Text>
        </View>

        <View style={styles.actions}>
          {['FIGHT', 'ACT', 'ITEM', 'MERCY'].map(item => (
            <TouchableOpacity
              key={item}
              disabled={phase !== 'player'}
              onPress={() => performAction(item)}
              style={[
                styles.actionButton,
                phase !== 'player' && styles.disabledAction
              ]}
            >
              <Text style={styles.actionText}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.message}>{message}</Text>

        {(phase === 'won' || phase === 'lost') && (
          <TouchableOpacity
            style={styles.restartButton}
            onPress={returnMenu}
          >
            <Text style={styles.white}>
              BACK TO MENU
            </Text>
          </TouchableOpacity>
        )}

        {phase === 'sans' && (
          <Text style={styles.dodgeHint}>
            DRAG YOUR FINGER TO MOVE
          </Text>
        )}

        {phase !== 'won' && phase !== 'lost' && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={returnMenu}
          >
            <Text style={styles.white}>EXIT BATTLE</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <View style={styles.menuHeader}>
        <Text style={styles.logo}>SANS</Text>
        <Text style={styles.title}>BATTLE ARENA</Text>
        <Text style={styles.subtitle}>
          CHOOSE YOUR OPPONENT
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.grid}
      >
        {BATTLES.map(battle => (
          <TouchableOpacity
            key={battle.name}
            onPress={() => setSelected(battle)}
            style={[
              styles.card,
              { borderColor: battle.color },
              selected.name === battle.name &&
                styles.selectedCard
            ]}
          >
            <PixelSans />

            <Text style={styles.name}>
              {battle.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.menuBottom}>
        <Text style={styles.selectedName}>
          {selected.name}
        </Text>

        <TouchableOpacity
          style={styles.startButton}
          onPress={startBattle}
        >
          <Text style={styles.startText}>
            START BATTLE
          </Text>
        </TouchableOpacity>
      </View>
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

  menuHeader: {
    alignItems: 'center',
    padding: 5
  },

  logo: {
    fontSize: 38,
    color: 'white',
    fontWeight: '900',
    letterSpacing: 8
  },

  title: {
    fontSize: 20,
    color: '#7777ff',
    fontWeight: 'bold',
    letterSpacing: 4
  },

  subtitle: {
    color: '#888888',
    fontSize: 10,
    marginTop: 5
  },

  scroll: {
    width: '100%',
    flex: 1
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    padding: 5
  },

  card: {
    width: '30%',
    minWidth: 105,
    height: 105,
    backgroundColor: '#15151d',
    borderWidth: 2,
    margin: 5,
    alignItems: 'center',
    justifyContent: 'center'
  },

  selectedCard: {
    backgroundColor: '#292943',
    borderWidth: 3
  },

  pixelCharacter: {
    alignItems: 'center',
    justifyContent: 'center'
  },

  pixelLine: {
    flexDirection: 'row'
  },

  pixel: {
    width: 7,
    height: 7
  },

  name: {
    color: 'white',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 5
  },

  menuBottom: {
    width: '100%',
    alignItems: 'center',
    padding: 8
  },

  selectedName: {
    color: 'white',
    fontSize: 15,
    marginBottom: 8
  },

  startButton: {
    width: '85%',
    maxWidth: 420,
    padding: 14,
    backgroundColor: '#e5ad35',
    alignItems: 'center'
  },

  startText: {
    color: '#08080c',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2
  },

  topBar: {
    width: '90%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 8
  },

  white: {
    color: 'white',
    fontSize: 13,
    fontWeight: 'bold'
  },

  bossArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },

  bossName: {
    color: 'white',
    fontSize: 16,
    marginTop: 5
  },

  arena: {
    backgroundColor: 'black',
    borderWidth: 3,
    borderColor: 'white',
    overflow: 'hidden',
    position: 'relative'
  },

  arenaHint: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 5,
    color: '#555555',
    fontSize: 10
  },

  heart: {
    position: 'absolute',
    width: 14,
    height: 14,
    backgroundColor: '#ff2020',
    transform: [{ rotate: '45deg' }],
    zIndex: 10
  },

  bone: {
    position: 'absolute',
    width: 14,
    height: 50,
    alignItems: 'center',
    zIndex: 5
  },

  boneEnd: {
    width: 14,
    height: 12,
    backgroundColor: 'white',
    borderRadius: 5
  },

  boneMiddle: {
    width: 8,
    height: 26,
    backgroundColor: 'white'
  },

  hpArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 8
  },

  hpBackground: {
    width: 150,
    height: 13,
    backgroundColor: '#4b1b1b'
  },

  hpFill: {
    height: 13,
    backgroundColor: '#e5d52d'
  },

  actions: {
    width: '95%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8
  },

  actionButton: {
    borderWidth: 2,
    borderColor: '#e5ad35',
    paddingVertical: 12,
    paddingHorizontal: 12,
    width: '23%',
    alignItems: 'center'
  },

  disabledAction: {
    opacity: 0.35
  },

  actionText: {
    color: '#e5ad35',
    fontWeight: 'bold',
    fontSize: 13
  },

  message: {
    color: 'white',
    fontSize: 13,
    padding: 5,
    textAlign: 'center'
  },

  dodgeHint: {
    color: '#777777',
    fontSize: 10,
    padding: 3
  },

  backButton: {
    padding: 8,
    backgroundColor: '#292943',
    marginBottom: 3
  },

  restartButton: {
    padding: 12,
    backgroundColor: '#34345c',
    marginBottom: 5
  }
});
