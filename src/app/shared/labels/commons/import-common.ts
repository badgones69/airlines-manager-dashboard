import {
  IMPORT_DESTINATIONS,
  IMPORT_HUBS,
  IMPORT_ROUTES,
  IMPORT_USERS,
} from '../../constants/forms-constants';
import { getNumberDestinationsLabel } from '../dialogs/import-destinations-dialog';
import { getNumberHubsLabel } from '../dialogs/import-hubs-dialog';
import { getNumberRoutesLabel } from '../dialogs/import-routes-dialog';
import { getNumberUsersLabel } from '../dialogs/import-users-dialog';

export function getDownloadTemplateFileInputLabel(): string {
  return 'Télécharger le modèle';
}

export function getImportFileInputLabel(): string {
  return 'Sélectionner le fichier';
}

export function getNumberLabel(origin: string, number: number): string {
  let numbersLabel: string = '';

  switch (origin) {
    case IMPORT_USERS:
      numbersLabel = getNumberUsersLabel(number);
      break;
    case IMPORT_HUBS:
      numbersLabel = getNumberHubsLabel(number);
      break;
    case IMPORT_DESTINATIONS:
      numbersLabel = getNumberDestinationsLabel(number);
      break;
    case IMPORT_ROUTES:
      numbersLabel = getNumberRoutesLabel(number);
      break;
  }
  return numbersLabel;
}

export function getImportButtonLabel() {
  return 'Importer';
}

export function getImportFileFormatErrorNotificationMessage(): string {
  return "Le fichier sélectionné n'est pas au format TXT !";
}

export function getImportFileHeaderErrorNotificationMessage(): string {
  return "Le fichier sélectionné n'a pas un en-tête valide !";
}

export function getImportFileNoDataWarningNotificationMessage(): string {
  return 'Le fichier sélectionné ne contient aucune donnée !';
}

export function getImportFileDataErrorNotificationMessage(): string {
  return "Les données de votre fichier d'import ne sont pas valides !";
}
