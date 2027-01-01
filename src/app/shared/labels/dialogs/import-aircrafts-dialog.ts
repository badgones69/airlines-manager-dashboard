import {
  getManufacturerLabel,
  getModelLabel,
  getHomeHubLabel,
} from '../commons/aircraft-common';
import {
  getAircraftFlightDepartureTimeLabel,
  getAircraftFlightLengthLabel,
  getAircraftFlightRouteLabel,
} from '../commons/flight-common';
import { getNumberFlightsLabel } from '../forms/aircraft-form';

const AIRCRAFTS_IMPORT_HEADER: string = `ID;${getManufacturerLabel()};${getModelLabel()};${getHomeHubLabel()}`;
export const FLIGHTS_IMPORT_HEADER: string = `ID AVION;${getAircraftFlightRouteLabel()};${getAircraftFlightDepartureTimeLabel()};${getAircraftFlightLengthLabel()}`;

export function getImportAircraftsFormTitle(): string {
  return "d'avion(s)";
}

export function getAircraftsImportTemplateFile(): string {
  return `${AIRCRAFTS_IMPORT_HEADER}\r\n${FLIGHTS_IMPORT_HEADER}`;
}

export function getNumberAircraftsLabel(
  numberAircrafts: number,
  numberFlights: number,
): string {
  return `${numberAircrafts?.toString()} avion(s) et ${getNumberFlightsLabel(numberFlights)}`;
}

export function getImportAircraftsFormSuccessNotificationMessage(): string {
  return 'Vos avions et leurs vols ont bien été importés !';
}
