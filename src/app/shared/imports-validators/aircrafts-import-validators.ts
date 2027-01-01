import { capitalize } from '../utils/labels-utils';
import { AirportService } from '../services/airport.service';
import { RouteService } from '../services/route.service';
import { AirportMapper } from '../mappers/AirportMapper';
import { RouteMapper } from '../mappers/RouteMapper';
import { Airport } from '../dto/Airport';
import { Flight } from '../dto/Flight';
import {
  generateAircraftRegistration,
  getManufacturerByName,
  getModelByName,
  validateAndFormatFlights,
} from '../utils/aviation-utils';
import { Route } from '../dto/Route';

function isValidManufacturer(manufacturer: any): boolean {
  return manufacturer > 0;
}

function isValidModel(model: any): boolean {
  return model > 0;
}

function isValidHomeHub(homeHub: any): boolean {
  return homeHub > 0;
}

function hasValidFlights(
  flightsCount: number,
  formattedFlights: Flight[],
): boolean {
  return flightsCount * 2 === formattedFlights.length;
}

export async function isValidAircraftsList(
  aircraftsList: any[],
  airportService: AirportService,
  routeService: RouteService,
): Promise<boolean> {
  const airportMapper: AirportMapper = new AirportMapper();
  const routeMapper: RouteMapper = new RouteMapper();
  const hubs: Airport[] = airportMapper.airportsListFromDB(
    await airportService.findAllHubs(),
  );
  const routes: Route[] = routeMapper.routesListFromDB(
    await routeService.findAllRoutes(),
  );

  let isValid: boolean = false;

  aircraftsList.forEach((aircraft) => {
    aircraft.manufacturer =
      getManufacturerByName(aircraft.manufacturer)?.id ?? 0;

    aircraft.model =
      getModelByName(aircraft.model, aircraft.manufacturer)?.id ?? 0;

    const homeHub: Airport | undefined = hubs.find(
      (hub) =>
        hub.iata === capitalize(aircraft.homeHub) ||
        capitalize(hub.name) === capitalize(aircraft.homeHub),
    );

    aircraft.homeHub = homeHub?.id ?? 0;
    aircraft.homeHubCountry = homeHub?.country ?? undefined;

    aircraft.flights = aircraft.flights ?? [];

    aircraft.flights.forEach((flight: any) => {
      const route: Route | undefined = routes.find(
        (route: any) =>
          route.departureHub.id === aircraft.homeHub &&
          (capitalize(route.arrivalAirport.name) === capitalize(flight.route) ||
            capitalize(route.arrivalAirport.iata) === capitalize(flight.route)),
      );

      if (route) {
        flight.route = route?.arrivalAirport;
      } else {
        return isValid;
      }
    });

    aircraft.registration = generateAircraftRegistration(
      aircraft.homeHubCountry,
    );
    aircraft.flightsCount = aircraft.flights.length;
    aircraft.flights = validateAndFormatFlights(
      aircraft.flights,
      aircraft.homeHub,
      routes.filter((route) => route.departureHub.id === aircraft.homeHub),
      true,
    );
  });

  isValid =
    aircraftsList.length > 0 &&
    aircraftsList.every(
      (aircraft) =>
        isValidManufacturer(aircraft.manufacturer) &&
        isValidModel(aircraft.model) &&
        isValidHomeHub(aircraft.homeHub) &&
        hasValidFlights(aircraft.flightsCount, aircraft.flights),
    );

  return isValid;
}
