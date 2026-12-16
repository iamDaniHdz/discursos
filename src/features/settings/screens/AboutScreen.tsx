import React from 'react';

import {ScrollView, View} from 'react-native';

import {Card, Divider, Icon, Text, useTheme} from 'react-native-paper';

import {APP_VERSION} from '../constants/settings.constants';
import {makeStyles, useAppTheme} from '../../../theme';

interface Feature {
  icon: string;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: 'book-open-variant-outline',
    title: 'Invitaciones de discursos',
    description:
      'Elige el bosquejo, la congregación y el orador, y comparte la invitación como imagen.',
  },
  {
    icon: 'account-multiple-outline',
    title: 'Asignaciones de la reunión',
    description:
      'Organiza las intervenciones por semana y envía a cada publicador y ayudante su asignación.',
  },
  {
    icon: 'home-outline',
    title: 'Inicio',
    description:
      'Los próximos discursos y las asignaciones de la semana de un vistazo.',
  },
  {
    icon: 'cloud-upload-outline',
    title: 'Respaldo',
    description:
      'Exporta tus datos a un archivo y recupéralos en otro teléfono.',
  },
];

const PRIVACY_POINTS: Feature[] = [
  {
    icon: 'cellphone-lock',
    title: 'Todo se guarda en tu teléfono',
    description: 'No necesitas cuenta ni conexión a internet para usarla.',
  },
  {
    icon: 'server-off',
    title: 'Sin servidores',
    description:
      'Tus datos no se envían a ningún lado. Solo salen del teléfono cuando tú compartes una imagen o un respaldo.',
  },
];

function ItemRow({icon, title, description}: Feature): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  return (
    <View style={styles.itemRow}>
      <View style={styles.itemIcon}>
        <Icon source={icon} size={18} color={colors.primary} />
      </View>

      <View style={styles.itemContent}>
        <Text variant="titleSmall" style={styles.itemTitle}>
          {title}
        </Text>
        <Text variant="bodySmall" style={styles.itemDescription}>
          {description}
        </Text>
      </View>
    </View>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
}

function InfoRow({label, value}: InfoRowProps): React.JSX.Element {
  const styles = useStyles();
  return (
    <View style={styles.infoRow}>
      <Text variant="bodyMedium" style={styles.infoLabel}>
        {label}
      </Text>
      <Text variant="bodyMedium" style={styles.infoValue}>
        {value}
      </Text>
    </View>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const styles = useStyles();
  return (
    <>
      <Text variant="labelMedium" style={styles.sectionTitle}>
        {title}
      </Text>

      <Card mode="contained" style={styles.card}>
        <Card.Content>{children}</Card.Content>
      </Card>
    </>
  );
}

export function AboutScreen(): React.JSX.Element {
  const {colors} = useAppTheme();
  const styles = useStyles();
  const theme = useTheme();

  return (
    <ScrollView
      style={[styles.screen, {backgroundColor: theme.colors.background}]}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Icon source="calendar-text-outline" size={36} color={colors.primary} />
        </View>

        <Text variant="titleLarge" style={styles.heroTitle}>
          Reuniones
        </Text>

        <Text variant="bodySmall" style={styles.heroCaption}>
          Invitaciones y asignaciones para tu congregación
        </Text>

        <View style={styles.versionBadge}>
          <Text variant="labelSmall" style={styles.versionText}>
            Versión {APP_VERSION}
          </Text>
        </View>
      </View>

      <SectionCard title="QUÉ PUEDES HACER">
        {FEATURES.map((feature, index) => (
          <React.Fragment key={feature.title}>
            {index > 0 ? <Divider style={styles.divider} /> : null}
            <ItemRow {...feature} />
          </React.Fragment>
        ))}
      </SectionCard>

      <SectionCard title="PRIVACIDAD">
        {PRIVACY_POINTS.map((point, index) => (
          <React.Fragment key={point.title}>
            {index > 0 ? <Divider style={styles.divider} /> : null}
            <ItemRow {...point} />
          </React.Fragment>
        ))}
      </SectionCard>

      <SectionCard title="APLICACIÓN">
        <InfoRow label="Nombre" value="Reuniones" />
        <Divider style={styles.divider} />
        <InfoRow label="Versión" value={APP_VERSION} />
        <Divider style={styles.divider} />
        <InfoRow label="Plataforma" value="Android" />
        <Divider style={styles.divider} />
        <InfoRow label="Desarrollado con" value="React Native" />
      </SectionCard>

      <SectionCard title="DESARROLLO">
        <View style={styles.developerRow}>
          <View style={styles.itemIcon}>
            <Icon source="code-tags" size={18} color={colors.primary} />
          </View>

          <View style={styles.itemContent}>
            <Text variant="bodySmall" style={styles.developerLabel}>
              Desarrollado por
            </Text>
            <Text variant="titleSmall" style={styles.itemTitle}>
              Daniel Hernández Cauich
            </Text>
          </View>
        </View>
      </SectionCard>

      <Text variant="bodySmall" style={styles.footerText}>
        Reuniones · Versión {APP_VERSION}
      </Text>
    </ScrollView>
  );
}

const useStyles = makeStyles(colors => ({
  screen: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },

  hero: {
    alignItems: 'center',
    paddingVertical: 16,
  },

  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },

  heroTitle: {
    marginTop: 12,
    fontWeight: '700',
  },

  heroCaption: {
    marginTop: 2,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },

  versionBadge: {
    marginTop: 10,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: colors.primarySofter,
  },

  versionText: {
    color: colors.primary,
    fontWeight: '700',
  },

  sectionTitle: {
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
    color: colors.textLabel,
    fontWeight: '700',
    letterSpacing: 0.6,
  },

  card: {
    borderRadius: 16,
    backgroundColor: colors.surface,
  },

  divider: {
    marginVertical: 12,
  },

  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },

  itemIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },

  itemContent: {
    flex: 1,
  },

  itemTitle: {
    fontWeight: '700',
  },

  itemDescription: {
    marginTop: 2,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  infoLabel: {
    color: colors.onSurfaceVariant,
  },

  infoValue: {
    fontWeight: '600',
  },

  developerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  developerLabel: {
    color: colors.onSurfaceVariant,
  },

  footerText: {
    marginTop: 28,
    textAlign: 'center',
    color: colors.textLabel,
  },
}));
