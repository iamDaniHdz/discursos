import React, {useEffect, useRef} from 'react';

import {Animated, Easing, Image, StyleSheet, View} from 'react-native';

import {Text} from 'react-native-paper';

import {APP_VERSION} from '../../features/settings/constants/settings.constants';
import {makeStyles, useAppTheme} from '../../theme';

const appIcon = require('../../assets/images/app-icon.png');
const appIconDark = require('../../assets/images/app-icon-dark.png');

/** Tiempo que se muestra antes de desvanecerse. */
const VISIBLE_MS = 1800;
const FADE_OUT_MS = 350;

interface SplashScreenProps {
  /** Se llama cuando termina de desvanecerse. */
  onFinish: () => void;
}

/**
 * Pantalla de bienvenida al abrir la app. Se dibuja encima de la app
 * (que ya carga detrás) con los colores del modo claro u oscuro.
 */
export function SplashScreen({onFinish}: SplashScreenProps): React.JSX.Element {
  const styles = useStyles();
  const {dark} = useAppTheme();

  const opacity = useRef(new Animated.Value(1)).current;
  const iconScale = useRef(new Animated.Value(0.85)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentOffset = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    const animation = Animated.sequence([
      // Entrada: el ícono crece un poco y el texto sube suavemente.
      Animated.parallel([
        Animated.spring(iconScale, {
          toValue: 1,
          friction: 6,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(contentOffset, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(VISIBLE_MS - 500),
      // Salida: se desvanece y deja ver la app.
      Animated.timing(opacity, {
        toValue: 0,
        duration: FADE_OUT_MS,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    animation.start(({finished}) => {
      if (finished) {
        onFinish();
      }
    });

    return () => animation.stop();
  }, [contentOffset, contentOpacity, iconScale, onFinish, opacity]);

  return (
    <Animated.View
      style={[styles.container, {opacity}]}
      accessibilityLabel="Discursos"
      accessibilityRole="image">
      <View style={styles.center}>
        <Animated.View
          style={[styles.iconFrame, {transform: [{scale: iconScale}]}]}>
          <Image
            source={dark ? appIconDark : appIcon}
            style={styles.icon}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.texts,
            {
              opacity: contentOpacity,
              transform: [{translateY: contentOffset}],
            },
          ]}>
          <Text variant="headlineMedium" style={styles.title}>
            Discursos
          </Text>

          <Text variant="bodyMedium" style={styles.tagline}>
            Invitaciones y asignaciones para tu congregación
          </Text>
        </Animated.View>
      </View>

      <Animated.View style={[styles.footer, {opacity: contentOpacity}]}>
        <Text variant="labelSmall" style={styles.version}>
          Versión {APP_VERSION}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const useStyles = makeStyles(colors => ({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
    elevation: 10,
    backgroundColor: colors.background,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },

  // El ícono ya trae su fondo redondeado (blanco en claro, oscuro en oscuro).
  iconFrame: {
    width: 128,
    height: 128,
  },

  icon: {
    width: '100%',
    height: '100%',
  },

  texts: {
    alignItems: 'center',
    marginTop: 24,
  },

  title: {
    fontWeight: '700',
    color: colors.onSurface,
  },

  tagline: {
    marginTop: 6,
    textAlign: 'center',
    color: colors.onSurfaceVariant,
  },

  footer: {
    alignItems: 'center',
    paddingBottom: 40,
  },

  version: {
    color: colors.textLabel,
    letterSpacing: 0.4,
  },
}));
