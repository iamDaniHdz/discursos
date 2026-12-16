import type {NativeStackNavigationOptions} from '@react-navigation/native-stack';

/*
 * Opciones de encabezado compartidas. Las pantallas de invitaciones y
 * asignaciones se registran en su propia pestaña y también en la del
 * Inicio, así que sus opciones viven aquí para no duplicarlas.
 */

export const stackScreenOptions: NativeStackNavigationOptions = {
  headerShadowVisible: false,
  animation: 'slide_from_right',
};

// El fondo del encabezado viene del tema de navegación (claro u oscuro).
const detailHeader: NativeStackNavigationOptions = {
  headerTitleAlign: 'center',
};

export function detailScreenOptions(
  title: string,
): NativeStackNavigationOptions {
  return {...detailHeader, title};
}

export function invitationFormOptions({
  route,
}: {
  route: {params?: {invitationId?: string}};
}): NativeStackNavigationOptions {
  return {
    ...detailHeader,
    title: route.params?.invitationId ? 'Editar invitación' : 'Nueva invitación',
  };
}

export const invitationPreviewOptions: NativeStackNavigationOptions = {
  ...detailHeader,
  title: 'Invitación',
};

export function assignmentFormOptions({
  route,
}: {
  route: {params?: {assignmentId?: string}};
}): NativeStackNavigationOptions {
  return {
    ...detailHeader,
    title: route.params?.assignmentId
      ? 'Editar asignación'
      : 'Nueva asignación',
  };
}

export const assignmentPreviewOptions: NativeStackNavigationOptions = {
  ...detailHeader,
  title: 'Asignación',
};
