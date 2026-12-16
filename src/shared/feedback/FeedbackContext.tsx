import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import {StyleSheet} from 'react-native';

import {Snackbar} from 'react-native-paper';

import {useSafeAreaInsets} from 'react-native-safe-area-context';

interface FeedbackOptions {
  /** Texto del botón de acción, por ejemplo "Deshacer". */
  actionLabel?: string;
  onAction?: () => void;
}

interface FeedbackMessage extends FeedbackOptions {
  id: number;
  text: string;
}

interface FeedbackContextValue {
  showMessage: (text: string, options?: FeedbackOptions) => void;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

/** Alto aproximado de la barra inferior, para que el aviso quede encima. */
const TAB_BAR_OFFSET = 76;

const DEFAULT_DURATION = 3000;
const ACTION_DURATION = 5000;

/**
 * Muestra avisos breves (Snackbar) en toda la app, por ejemplo
 * "Invitación guardada" o "Asignación eliminada · Deshacer".
 */
export function FeedbackProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState<FeedbackMessage | null>(null);

  const showMessage = useCallback(
    (text: string, options?: FeedbackOptions) => {
      // Un id nuevo reinicia el tiempo aunque el texto se repita.
      setMessage({id: Date.now(), text, ...options});
    },
    [],
  );

  const handleDismiss = useCallback(() => {
    setMessage(null);
  }, []);

  const value = useMemo(() => ({showMessage}), [showMessage]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      <Snackbar
        key={message?.id}
        visible={message !== null}
        onDismiss={handleDismiss}
        duration={message?.actionLabel ? ACTION_DURATION : DEFAULT_DURATION}
        wrapperStyle={[
          styles.wrapper,
          {bottom: insets.bottom + TAB_BAR_OFFSET},
        ]}
        style={styles.snackbar}
        action={
          message?.actionLabel
            ? {
                label: message.actionLabel,
                onPress: () => message.onAction?.(),
              }
            : undefined
        }>
        {message?.text ?? ''}
      </Snackbar>
    </FeedbackContext.Provider>
  );
}

export function useFeedback(): FeedbackContextValue {
  const context = useContext(FeedbackContext);

  if (!context) {
    throw new Error('useFeedback debe usarse dentro de <FeedbackProvider>.');
  }

  return context;
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 8,
  },

  snackbar: {
    borderRadius: 12,
  },
});
