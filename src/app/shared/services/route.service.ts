import { Injectable } from '@angular/core';
import supabase from '../constants/services-constants';
import { v7 as uuidv7 } from 'uuid';
import { getFormModeLabel } from '../labels/commons/form-common';
import { ADD_FORM_MODE, EDIT_FORM_MODE } from '../constants/forms-constants';
import {
  getExistingRouteErrorNotificationMessage,
  getRouteFormTitle,
} from '../labels/forms/route-form';
import { NotificationService } from './notification.service';
import {
  getTechnicalErrorMessage,
  getTechnicalErrorTitle,
} from '../labels/errors';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RouteService {
  readonly routes$: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);

  constructor(readonly notificationService: NotificationService) {
    this.refreshRoutesList();
  }

  /* Routes list loading */
  public refreshRoutesList(): void {
    this.findAllRoutes()
      .then((routes) => {
        if (routes.length === 0) {
          throw new Error('Technical error');
        } else {
          this.routes$.next(routes);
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

  /* Routes list reading */
  public get routes(): Observable<any[]> {
    return this.routes$;
  }

  /* All routes retrieving */
  public async findAllRoutes(): Promise<any[]> {
    const { data } = await supabase.from('ROUTE').select(
      `*,
        routeDepartureHub:AIRPORT!routeDepartureHub(*),
        routeArrivalAirport:AIRPORT!routeArrivalAirport(*)
      `,
    );

    return data || [];
  }

  /* Route retrieving */
  public async findRoute(routeUUID: string): Promise<any> {
    const { data } = await supabase
      .from('ROUTE')
      .select(
        `*,
          routeDepartureHub:AIRPORT!routeDepartureHub(*),
          routeArrivalAirport:AIRPORT!routeArrivalAirport(*)
        `,
      )
      .eq('routeUUID', routeUUID);

    return data?.[0];
  }

  /* Routes retrieving by departure hub */
  public async findRoutesByDepartureHub(departureHub: number): Promise<any> {
    const { data } = await supabase
      .from('ROUTE')
      .select(
        `*,
          routeDepartureHub:AIRPORT!routeDepartureHub(*),
          routeArrivalAirport:AIRPORT!routeArrivalAirport(*)
        `,
      )
      .eq('routeDepartureHub', departureHub);

    return data || [];
  }

  /* Route creation */
  public async createRoute(routeToCreate: any): Promise<any> {
    const { routeDepartureHub, routeArrivalAirport } = routeToCreate;

    const response = await supabase
      .from('ROUTE')
      .insert({
        routeUUID: uuidv7(),
        routeDepartureHub,
        routeArrivalAirport,
      })
      .select();

    this.refreshRoutesList();

    if (response.status === 409) {
      /* Existing route error notification showing */
      this.notificationService.showErrorNotification(
        `${getFormModeLabel(
          ADD_FORM_MODE,
        )} ${getRouteFormTitle()}`.toUpperCase(),
        `${getExistingRouteErrorNotificationMessage()}`,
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

  /* Routes import */
  public async importRoutes(routesToImport: any[]): Promise<any> {
    const routesResponsesStatus: string[] = [];

    await Promise.all(
      routesToImport.map(async (route: any) => {
        const routeResponse: any = await this.createRoute(route);

        if (routeResponse.status.toString().startsWith('20')) {
          routesResponsesStatus.push(routeResponse.status.toString());
        }
      }),
    );

    this.refreshRoutesList();

    if (routesResponsesStatus.length === routesToImport.length) {
      return true;
    } else {
      /* Technical error notification showing */
      this.notificationService.showErrorNotification(
        `${getTechnicalErrorTitle()}`,
        `${getTechnicalErrorMessage()}`,
      );
    }
  }

  /* Route updating */
  public async updateRoute(routeUpdated: any): Promise<any> {
    const { routeUUID, routeDepartureHub, routeArrivalAirport } = routeUpdated;

    const response = await supabase
      .from('ROUTE')
      .update({
        routeDepartureHub,
        routeArrivalAirport,
      })
      .eq('routeUUID', routeUUID)
      .select();

    this.refreshRoutesList();

    if (response.status === 409) {
      /* Existing route error notification showing */
      this.notificationService.showErrorNotification(
        `${getFormModeLabel(
          EDIT_FORM_MODE,
        )} ${getRouteFormTitle()}`.toUpperCase(),
        `${getExistingRouteErrorNotificationMessage()}`,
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

  /* Route deletion */
  public async deleteRoute(routeUUID: string): Promise<any> {
    const response = await supabase
      .from('ROUTE')
      .delete()
      .eq('routeUUID', routeUUID);

    this.refreshRoutesList();
    return response;
  }
}
