import React from 'react';

import {ScrollView, StyleSheet, View} from 'react-native';

import {Card, Divider, Icon, Text, useTheme} from 'react-native-paper';

import {APP_VERSION} from '../constants/settings.constants';

interface InfoRowProps {
  icon: string;
  label: string;
  value: string;
}

function InfoRow({icon, label, value}: InfoRowProps): React.JSX.Element {
  const theme = useTheme();

  return (
    <View style={styles.informationRow}>
      <View style={styles.iconContainer}>
        <Icon source={icon} size={22} color={theme.colors.primary} />
      </View>

      <View style={styles.informationContent}>
        <Text variant="labelLarge" style={styles.informationLabel}>
          {label}
        </Text>

        <Text variant="bodyLarge">{value}</Text>
      </View>
    </View>
  );
}

export function AboutScreen(): React.JSX.Element {
  const theme = useTheme();

  return (
    <ScrollView
      style={[styles.screen, {backgroundColor: theme.colors.background}]}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <Card mode="contained" style={styles.card}>
        <Card.Content>
          <View style={styles.aboutHeader}>
            <View style={styles.largeIconContainer}>
              <Icon
                source="calendar-text-outline"
                size={32}
                color={theme.colors.primary}
              />
            </View>

            <View style={styles.aboutTitleContainer}>
              <Text variant="titleLarge" style={styles.aboutTitle}>
                Discursos
              </Text>

              <Text variant="bodySmall" style={styles.aboutCaption}>
                Invitaciones digitales
              </Text>
            </View>
          </View>

          <Text variant="bodyMedium" style={styles.description}>
            Aplicación para crear, visualizar y compartir invitaciones
            digitales de discursos públicos y asignaciones de la reunión.
            Permite seleccionar el bosquejo, la congregación anfitriona y los
            datos del orador de forma rápida y sencilla.
          </Text>
        </Card.Content>
      </Card>

      <Text variant="titleMedium" style={styles.sectionTitle}>
        Aplicación
      </Text>

      <Card mode="contained" style={styles.card}>
        <Card.Content>
          <InfoRow
            icon="application-outline"
            label="Nombre"
            value="Discursos"
          />

          <Divider style={styles.divider} />

          <InfoRow
            icon="information-outline"
            label="Versión"
            value={APP_VERSION}
          />
        </Card.Content>
      </Card>

      <Text variant="titleMedium" style={styles.sectionTitle}>
        Desarrollo
      </Text>

      <Card mode="contained" style={styles.card}>
        <Card.Content>
          <InfoRow
            icon="code-tags"
            label="Desarrollado por"
            value="Daniel Hernández Cauich"
          />
        </Card.Content>
      </Card>

      <Text variant="bodySmall" style={styles.footerText}>
        Discursos · Versión {APP_VERSION}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 8,
    paddingBottom: 40,
  },

  sectionTitle: {
    marginTop: 24,
    marginBottom: 10,
    fontWeight: '600',
  },

  card: {
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },

  informationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DCE8FF',
  },

  informationContent: {
    flex: 1,
    marginLeft: 14,
  },

  informationLabel: {
    marginBottom: 2,
    opacity: 0.65,
  },

  divider: {
    marginVertical: 16,
  },

  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  largeIconContainer: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DCE8FF',
  },

  aboutTitleContainer: {
    flex: 1,
    marginLeft: 16,
  },

  aboutTitle: {
    fontWeight: '700',
  },

  aboutCaption: {
    marginTop: 2,
    opacity: 0.65,
  },

  description: {
    marginTop: 18,
    lineHeight: 22,
    opacity: 0.8,
  },

  footerText: {
    marginTop: 28,
    textAlign: 'center',
    opacity: 0.5,
  },
});
