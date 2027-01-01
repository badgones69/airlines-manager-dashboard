import { Injectable } from '@angular/core';
import supabase from '../constants/services-constants';
import { v7 as uuidv7 } from 'uuid';
import { BehaviorSubject, Observable } from 'rxjs';
import { showIATAUniquenessErrorNotification } from '../components/airport-form/airport-form.component';
import { NotificationService } from './notification.service';
import { ADD_FORM_MODE, EDIT_FORM_MODE } from '../constants/forms-constants';
import { getHubFormTitle } from '../labels/forms/hub-form';
import { getDestinationFormTitle } from '../labels/forms/destination-form';
import {
  getTechnicalErrorMessage,
  getTechnicalErrorTitle,
} from '../labels/errors';

@Injectable({
  providedIn: 'root',
})
export class AirportService {
  readonly hubs$: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);
  readonly destinations$: BehaviorSubject<any[]> = new BehaviorSubject<any[]>(
    [],
  );

  constructor(readonly notificationService: NotificationService) {
    this.refreshHubsList();
    this.refreshDestinationsList();
  }

  /* Hubs list loading */
  public refreshHubsList(): void {
    this.findAllHubs()
      .then((hubs) => {
        if (hubs.length === 0) {
          throw new Error('Technical error');
        } else {
          this.hubs$.next(hubs);
        }
      })
      .catch((error: Error) => {
        if (error.message === 'Technical error') {
          /* Technical error notification showing */
          this.notificationService.showErrorNotification(
            `${getTechnicalErrorTitle()}`,
            `${getTechnicalErrorMessage()}`,
          );
        }
      });
  }

  /* Destinations list loading */
  public refreshDestinationsList(): void {
    this.findAllDestinations()
      .then((destinations) => {
        if (destinations.length === 0) {
          throw new Error('Technical error');
        } else {
          this.destinations$.next(destinations);
        }
      })
      .catch((error: Error) => {
        if (error.message === 'Technical error') {
          /* Technical error notification showing */
          this.notificationService.showErrorNotification(
            `${getTechnicalErrorTitle()}`,
            `${getTechnicalErrorMessage()}`,
          );
        }
      });
  }

  /* Hubs list reading */
  public get hubs(): Observable<any[]> {
    return this.hubs$;
  }

  /* Destinations list reading */
  public get destinations(): Observable<any[]> {
    return this.destinations$;
  }

  /* All hubs retrieving */
  public async findAllHubs(): Promise<any[]> {
    const { data } = await supabase
      .from('AIRPORT')
      .select()
      .eq('airportHub', true);

    return data || [];
  }

  /* All destinations retrieving */
  public async findAllDestinations(): Promise<any[]> {
    const { data } = await supabase
      .from('AIRPORT')
      .select()
      .eq('airportHub', false);

    return data || [];
  }

  /* Airport retrieving */
  public async findAirport(airportUUID: string): Promise<any> {
    const { data } = await supabase
      .from('AIRPORT')
      .select()
      .eq('airportUUID', airportUUID);

    return data?.[0];
  }

  /* Airport creation */
  public async createAirport(airportToCreate: any): Promise<any> {
    const {
      airportIATA,
      airportName,
      airportCity,
      airportLatitude,
      airportLongitude,
      airportCountry,
      airportRegion,
      airportHub,
    } = airportToCreate;

    const response = await supabase
      .from('AIRPORT')
      .insert({
        airportUUID: uuidv7(),
        airportIATA,
        airportName,
        airportCity,
        airportLatitude,
        airportLongitude,
        airportCountry,
        airportRegion,
        airportHub,
      })
      .select();

    this.refreshHubsList();
    this.refreshDestinationsList();

    if (response.status === 409) {
      /* IATA uniqueness error notification showing */
      showIATAUniquenessErrorNotification(
        this.notificationService,
        ADD_FORM_MODE,
        airportHub ? getHubFormTitle() : getDestinationFormTitle(),
      );
    } else if (response.status.toString().startsWith('20')) {
      return response;
    } else {
      /* Technical error notification showing */
      this.notificationService.showErrorNotification(
        `${getTechnicalErrorTitle()}`,
        `${getTechnicalErrorMessage()}`,
      );
    }
  }

  /* Airports import */
  public async importAirports(airportsToImport: any[]): Promise<any> {
    const airportsResponsesStatus: string[] = [];

    await Promise.all(
      airportsToImport.map(async (airport: any) => {
        const airportResponse: any = await this.createAirport(airport);

        if (airportResponse.status.toString().startsWith('20')) {
          airportsResponsesStatus.push(airportResponse.status.toString());
        }
      }),
    );

    this.refreshHubsList();
    this.refreshDestinationsList();

    if (airportsResponsesStatus.length === airportsToImport.length) {
      return true;
    } else {
      /* Technical error notification showing */
      this.notificationService.showErrorNotification(
        `${getTechnicalErrorTitle()}`,
        `${getTechnicalErrorMessage()}`,
      );
    }
  }

  /* Airport updating */
  public async updateAirport(airportUpdated: any): Promise<any> {
    const {
      airportUUID,
      airportIATA,
      airportName,
      airportCity,
      airportLatitude,
      airportLongitude,
      airportCountry,
      airportRegion,
    } = airportUpdated;

    const response = await supabase
      .from('AIRPORT')
      .update({
        airportIATA,
        airportName,
        airportCity,
        airportLatitude,
        airportLongitude,
        airportCountry,
        airportRegion,
      })
      .eq('airportUUID', airportUUID)
      .select();

    this.refreshHubsList();
    this.refreshDestinationsList();

    if (response.status === 409) {
      /* IATA uniqueness error notification showing */
      showIATAUniquenessErrorNotification(
        this.notificationService,
        EDIT_FORM_MODE,
        airportUpdated.airportHub
          ? getHubFormTitle()
          : getDestinationFormTitle(),
      );
    } else if (response.status.toString().startsWith('20')) {
      return response.data;
    } else {
      /* Technical error notification showing */
      this.notificationService.showErrorNotification(
        `${getTechnicalErrorTitle()}`,
        `${getTechnicalErrorMessage()}`,
      );
    }
  }

  /* Airport deletion */
  public async deleteAirport(airportUUID: string): Promise<any> {
    const response = await supabase
      .from('AIRPORT')
      .delete()
      .eq('airportUUID', airportUUID);

    this.refreshHubsList();
    this.refreshDestinationsList();
    return response;
  }
}
