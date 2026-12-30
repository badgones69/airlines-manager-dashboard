import { inject, Injectable } from '@angular/core';
import supabase from '../constants/services-constants';
import { v7 as uuidv7 } from 'uuid';
import { NotificationService } from './notification.service';
import {
  getTechnicalErrorMessage,
  getTechnicalErrorTitle,
} from '../labels/errors';
import { BehaviorSubject, Observable } from 'rxjs';
import { FlightService } from './flight.service';

@Injectable({
  providedIn: 'root',
})
export class AircraftService {
  public flightService: FlightService = inject(FlightService);

  readonly aircrafts$: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);
  readonly aircraftFlights$: BehaviorSubject<any> = new BehaviorSubject<any>(
    {},
  );

  constructor(readonly notificationService: NotificationService) {
    this.refreshAircraftsList();
    this.refreshAircraftFlights();
  }

  /* Aircrafts list loading */
  public refreshAircraftsList(): void {
    this.findAllAircrafts().then((aircrafts) => {
      if (aircrafts.length === 0) {
        throw new Error('Technical error');
      } else {
        this.aircrafts$.next(aircrafts);
      }
    }).catch((error: Error) => {
      if( error.message === 'Technical error' ) {
        /* Technical error notification showing */
        this.notificationService.showErrorNotification(
          `${getTechnicalErrorTitle()}`,
          `${getTechnicalErrorMessage()}`,
        );
      }
    });
  }

  /* Aircraft flights loading */
  public refreshAircraftFlights(aircraftFlights?: any): void {
    if (aircraftFlights) {
      this.aircraftFlights$.next(aircraftFlights);
    }
  }

  /* Aircrafts list reading */
  public get aircrafts(): Observable<any[]> {
    return this.aircrafts$;
  }

  /* Aircraft flights reading */
  public get aircraftFlights(): Observable<any> {
    return this.aircraftFlights$;
  }

  /* All aircrafts retrieving */
  public async findAllAircrafts(): Promise<any[]> {
    const { data } = await supabase.from('AIRCRAFT').select(
      `*,
        aircraftHomeHub:AIRPORT!aircraftHomeHub(*),
        aircraftFlights:FLIGHT(
          *,
          flightRoute:ROUTE!flightRoute(
            *,
            routeDepartureHub:AIRPORT!routeDepartureHub(*),
            routeArrivalAirport:AIRPORT!routeArrivalAirport(*)
          )
        )
      `,
    );

    return data || [];
  }

  /* Aircraft creation */
  public async createAircraft(aircraftToCreate: any): Promise<any> {
    const {
      aircraftRegistration,
      aircraftManufacturer,
      aircraftModel,
      aircraftHomeHub,
      aircraftFlights,
    } = aircraftToCreate;

    const aircraftResponse = await supabase
      .from('AIRCRAFT')
      .insert({
        aircraftUUID: uuidv7(),
        aircraftRegistration,
        aircraftManufacturer,
        aircraftModel,
        aircraftHomeHub,
      })
      .select();

    if (aircraftResponse.status.toString().startsWith('20')) {
      const aircraftId: number = aircraftResponse.data![0]!.aircraftID;
      const flightsResponsesStatus: string[] = [];

      await Promise.all(
        aircraftFlights.map(async (flight: any) => {
          const flightResponse: any = await this.flightService.createFlight(
            flight,
            aircraftId,
          );

          if (flightResponse.status.toString().startsWith('20')) {
            flightsResponsesStatus.push(flightResponse.status.toString());
          }
        }),
      );

      this.refreshAircraftsList();

      if (flightsResponsesStatus.length === aircraftFlights.length) {
        /* Flight numbers caching */
        this.flightService
          .findAllExistingFlightNumbers()
          .then((existingFlightNumbers) => {
            if (existingFlightNumbers) {
              this.flightService.cacheExistingFlightNumbers(
                existingFlightNumbers.map((flight) => flight.flightNumber),
              );
              return aircraftResponse;
            } else {
              throw new Error('Technical error');
            }
          })
          .catch((error: Error) => {
            if( error.message === 'Technical error' ) {
              /* Technical error notification showing */
              this.notificationService.showErrorNotification(
                `${getTechnicalErrorTitle()}`,
                `${getTechnicalErrorMessage()}`,
              );
            }
          });
      } else {
        /* Technical error notification showing */
        this.notificationService.showErrorNotification(
          `${getTechnicalErrorTitle()}`,
          `${getTechnicalErrorMessage()}`,
        );
      }
    } else {
      /* Technical error notification showing */
      this.notificationService.showErrorNotification(
        `${getTechnicalErrorTitle()}`,
        `${getTechnicalErrorMessage()}`,
      );
    }
  }

  /* Aircrafts import */
  public async importAircrafts(aircraftsToImport: any[]): Promise<any> {
    const aircraftsResponsesStatus: string[] = [];

    await Promise.all(
      aircraftsToImport.map(async (aircraft: any) => {
        const userResponse: any = await this.createAircraft(aircraft);

        if (userResponse.status.toString().startsWith('20')) {
          aircraftsResponsesStatus.push(userResponse.status.toString());
        }
      }),
    );

    this.refreshAircraftsList();

    if (aircraftsResponsesStatus.length === aircraftsToImport.length) {
      return true;
    } else {
      /* Technical error notification showing */
      this.notificationService.showErrorNotification(
        `${getTechnicalErrorTitle()}`,
        `${getTechnicalErrorMessage()}`,
      );
    }
  }

  /* Aircraft updating */
  public async updateAircraft(aircraftUpdated: any): Promise<any> {
    const {
      aircraftUUID,
      aircraftRegistration,
      aircraftManufacturer,
      aircraftModel,
      aircraftHomeHub,
      aircraftFlights,
    } = aircraftUpdated;

    const aircraftResponse = await supabase
      .from('AIRCRAFT')
      .update({
        aircraftRegistration,
        aircraftManufacturer,
        aircraftModel,
        aircraftHomeHub,
      })
      .eq('aircraftUUID', aircraftUUID)
      .select();

    if (aircraftResponse.status.toString().startsWith('20')) {
      const aircraftId: number = aircraftResponse.data![0]!.aircraftID;
      const oldAircraftFlights: any[] =
        await this.flightService.findFlightsByAircraft(aircraftId);
      let flightsToCreate: any[] = [];
      let flightsToDelete: any[] = [];
      const flightsResponsesStatus: string[] = [];

      if (aircraftFlights.length > oldAircraftFlights.length) {
        flightsToCreate = aircraftFlights.splice(
          oldAircraftFlights.length,
          aircraftFlights.length - oldAircraftFlights.length,
        );

        await Promise.all(
          flightsToCreate.map(async (flight: any) => {
            const flightResponse: any = await this.flightService.createFlight(
              flight,
              aircraftId,
            );

            if (flightResponse.status.toString().startsWith('20')) {
              flightsResponsesStatus.push(flightResponse.status.toString());
            }
          }),
        );
      } else if (aircraftFlights.length < oldAircraftFlights.length) {
        flightsToDelete = oldAircraftFlights.splice(
          aircraftFlights.length,
          oldAircraftFlights.length - aircraftFlights.length,
        );

        await Promise.all(
          flightsToDelete.map(async (flight: any) => {
            const flightResponse: any = await this.flightService.deleteFlight(
              flight.flightUUID,
            );

            if (flightResponse.status.toString().startsWith('20')) {
              flightsResponsesStatus.push(flightResponse.status.toString());
            }
          }),
        );
      }

      oldAircraftFlights.forEach((oldFlight, index) => {
        aircraftFlights[index].flightUUID = oldFlight.flightUUID;
        aircraftFlights[index].flightNumber = oldFlight.flightNumber;
      });

      await Promise.all(
        aircraftFlights.map(async (flight: any) => {
          const flightResponse: any =
            await this.flightService.updateFlight(flight);

          if (flightResponse.status.toString().startsWith('20')) {
            flightsResponsesStatus.push(flightResponse.status.toString());
          }
        }),
      );

      this.refreshAircraftsList();

      if (
        flightsResponsesStatus.length ==
        aircraftFlights.length + flightsToCreate.length + flightsToDelete.length
      ) {
        /* Flight numbers caching */
        this.flightService
          .findAllExistingFlightNumbers()
          .then((existingFlightNumbers) => {
            if (existingFlightNumbers) {
              this.flightService.cacheExistingFlightNumbers(
                existingFlightNumbers.map((flight) => flight.flightNumber),
              );
              return aircraftResponse.data;
            } else {
              throw new Error('Technical error');
            }
          })
          .catch((error: Error) => {
            if( error.message === 'Technical error' ) {
              /* Technical error notification showing */
              this.notificationService.showErrorNotification(
                `${getTechnicalErrorTitle()}`,
                `${getTechnicalErrorMessage()}`,
              );
            }
          });
      } else {
        /* Technical error notification showing */
        this.notificationService.showErrorNotification(
          `${getTechnicalErrorTitle()}`,
          `${getTechnicalErrorMessage()}`,
        );
      }
    } else {
      /* Technical error notification showing */
      this.notificationService.showErrorNotification(
        `${getTechnicalErrorTitle()}`,
        `${getTechnicalErrorMessage()}`,
      );
    }
  }

  /* Aircraft deletion */
  public async deleteAircraft(aircraftUUID: string): Promise<any> {
    const response = await supabase
      .from('AIRCRAFT')
      .delete()
      .eq('aircraftUUID', aircraftUUID);

    this.refreshAircraftsList();
    return response;
  }
}
