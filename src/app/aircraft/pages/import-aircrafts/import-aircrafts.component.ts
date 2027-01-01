import { Component, inject, OnInit } from '@angular/core';
import { NotificationService } from '../../../shared/services/notification.service';
import { AircraftService } from '../../../shared/services/aircraft.service';
import {
  IMPORT_FORM_MODE,
  IMPORT_AIRCRAFTS,
} from '../../../shared/constants/forms-constants';
import { ImportDialogComponent } from '../../../shared/components/import-dialog/import-dialog.component';
import {
  getImportAircraftsFormSuccessNotificationMessage,
  getImportAircraftsFormTitle,
  getAircraftsImportTemplateFile,
} from '../../../shared/labels/dialogs/import-aircrafts-dialog';
import { getFormModeLabel } from '../../../shared/labels/commons/form-common';
import { isValidAircraftsList } from '../../../shared/imports-validators/aircrafts-import-validators';
import { AircraftMapper } from '../../../shared/mappers/AircraftMapper';
import { getImportFileDataErrorNotificationMessage } from '../../../shared/labels/commons/import-common';
import { AirportService } from '../../../shared/services/airport.service';
import { RouteService } from '../../../shared/services/route.service';

@Component({
  selector: 'import-aircrafts',
  standalone: true,
  imports: [ImportDialogComponent],
  templateUrl: './import-aircrafts.component.html',
  styleUrls: [],
})
export class ImportAircraftsComponent implements OnInit {
  public origin: string = IMPORT_AIRCRAFTS;
  public aircraftsImportDialogTitle!: string;
  public aircraftsImportTemplateFileName!: string;
  public aircraftsImportTemplateFile!: Blob;

  public aircraftMapper: AircraftMapper = new AircraftMapper();

  /* Injections */
  public aircraftService: AircraftService = inject(AircraftService);
  public airportService: AirportService = inject(AirportService);
  public routeService: RouteService = inject(RouteService);

  constructor(readonly notificationService: NotificationService) {}

  ngOnInit(): void {
    this.aircraftsImportDialogTitle = `${getFormModeLabel(
      IMPORT_FORM_MODE,
    )} ${getImportAircraftsFormTitle()}`;
    this.aircraftsImportTemplateFileName = 'import_aircrafts_template.txt';
    this.aircraftsImportTemplateFile = new Blob(
      [`${getAircraftsImportTemplateFile()}`],
      { type: 'text/plain;charset=utf-8,' },
    );
  }

  /* Aircrafts importing */
  importAircrafts(aircrafts: any[]): void {
    isValidAircraftsList(aircrafts, this.airportService, this.routeService)
      .then((isValid: boolean) => {
        if (isValid) {
          const aircraftsLitToDB: any[] =
            this.aircraftMapper.aircraftsListToDB(aircrafts);
          // Aircrafts import
          return this.aircraftService.importAircrafts(aircraftsLitToDB);
        } else {
          throw new Error('Import file data error');
        }
      })
      .then((result: any) => {
        // If aircrafts are imported
        if (result) {
          /* Success notification showing */
          this.notificationService.showSuccessNotification(
            this.aircraftsImportDialogTitle.toUpperCase(),
            `${getImportAircraftsFormSuccessNotificationMessage()}`,
          );
        }
      })
      .catch((error: Error) => {
        if (error.message === 'Import file data error') {
          /* Import file data error notification showing */
          this.notificationService.showErrorNotification(
            this.aircraftsImportDialogTitle.toUpperCase(),
            `${getImportFileDataErrorNotificationMessage()}`,
          );
        }
      });
  }
}
