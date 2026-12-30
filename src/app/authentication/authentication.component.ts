import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import {
  FormGroup,
  Validators,
  FormsModule,
  FormControl,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ToastrModule } from 'ngx-toastr';
import { NotificationService } from '../shared/services/notification.service';
import { UserService } from '../shared/services/user.service';
import { Router } from '@angular/router';
import {
  getAuthenticationFormTitle,
  getSubmitButtonLabel,
  getErrorNotificationMessage,
} from '../shared/labels/forms/authentication-form';
import {
  getPasswordInputLabel,
  getRequiredFieldErrorMessage,
  getResetButtonIcon,
  getResetButtonLabel,
  getResetButtonType,
} from '../shared/labels/commons/form-common';
import { getLoginLabel } from '../shared/labels/commons/user-common';
import { User } from '../shared/dto/User';
import { UserMapper } from '../shared/mappers/UserMapper';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { APP_LANGUAGE_STORAGE_NAME } from '../shared/constants/storage-constants';
import { FRENCH } from '../shared/constants/language-constants';
import {
  ADD_FORM_MODE,
  REQUIRED_ERROR,
} from '../shared/constants/forms-constants';
import { compare } from 'bcrypt-ts';
import {
  getTechnicalErrorMessage,
  getTechnicalErrorTitle,
} from '../shared/labels/errors';
import { FlightService } from '../shared/services/flight.service';

@Component({
  selector: 'authentication',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    ToastrModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './authentication.component.html',
  styleUrl: '../shared/styles/forms.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthenticationComponent implements OnInit {
  public userMapper: UserMapper = new UserMapper();
  public userFound!: any;

  /* Form properties */
  public authenticationForm!: FormGroup;
  public authenticationFormTitle: string = '';
  public showPassword: boolean = false;

  /* Form fields identifiers */
  public loginFieldIdentifier: string = 'login';
  public pass_wordFieldIdentifier: string = 'password';

  /* Form fields labels */
  public loginInputLabel: string = '';
  public passwordInputLabel: string = '';

  /* Buttons labels and icons */
  public submitButtonLabel: string = '';
  public resetButtonLabel: string = '';
  public resetButtonIcon: string = '';
  public resetButtonType: string = '';

  /* Injections */
  public userService: UserService = inject(UserService);
  public flightService: FlightService = inject(FlightService);
  public router: Router = inject(Router);

  constructor(readonly notificationService: NotificationService) {
    /* Form fields creation & constraints definition */
    this.authenticationForm = new FormGroup({
      login: new FormControl('', Validators.required),
      password: new FormControl('', Validators.required),
    });
  }

  ngOnInit(): void {
    // App default language definition
    sessionStorage.setItem(APP_LANGUAGE_STORAGE_NAME, FRENCH);

    /* Form title, fields and buttons initialization */
    this.authenticationFormTitle = getAuthenticationFormTitle();
    this.loginInputLabel = getLoginLabel();
    this.passwordInputLabel = getPasswordInputLabel();
    this.submitButtonLabel = getSubmitButtonLabel();
    this.resetButtonLabel = getResetButtonLabel(ADD_FORM_MODE);
    this.resetButtonIcon = getResetButtonIcon(ADD_FORM_MODE);
    this.resetButtonType = getResetButtonType(ADD_FORM_MODE);
  }

  /* Password showing toggle listener */
  showPasswordToggle(): void {
    this.showPassword = !this.showPassword;
  }

  /* Password field validation */
  isPasswordFieldInvalid(): boolean {
    return (
      (this.authenticationForm.get(this.pass_wordFieldIdentifier)?.invalid &&
        (this.authenticationForm.get(this.pass_wordFieldIdentifier)?.dirty ||
          this.authenticationForm.get(this.pass_wordFieldIdentifier)
            ?.touched)) ??
      true
    );
  }

  /* Login field error message(s) display */
  displayLoginErrorMessage(): string {
    if (
      this.authenticationForm
        .get(this.loginFieldIdentifier)
        ?.hasError(REQUIRED_ERROR)
    ) {
      return getRequiredFieldErrorMessage();
    }
    return '';
  }

  /* Password field error message(s) display */
  displayPasswordErrorMessage(): string {
    if (
      this.authenticationForm
        .get(this.pass_wordFieldIdentifier)
        ?.hasError(REQUIRED_ERROR)
    ) {
      return getRequiredFieldErrorMessage();
    }
    return '';
  }

  /* Form submit */
  submitAuthenticationForm(): void {
    // User verification
    this.userService
      .authenticateUser(this.authenticationForm.value.login)
      .then((result: any) => {
        if (result) {
          // If user exists
          if (result.length > 0) {
            this.userFound = result[0];
            // Password comparison
            return compare(
              this.authenticationForm.value.password,
              this.userFound.userPassword,
            );
          } else {
            throw new Error('Authentication failed');
          }
        } else {
          throw new Error('Technical error');
        }
      }).then((isValid: any) => {
        // If password is valid
        if (isValid) {
          // User mapping
          const user: User = this.userMapper.userFromDB(this.userFound);
          // Session opening
          this.userService.connectUser(user);
          /* Flight numbers caching */
          return this.flightService
            .findAllExistingFlightNumbers();
        } else {
          throw new Error('Authentication failed');
        }
      }).then((existingFlightNumbers) => {
        if (existingFlightNumbers) {
          this.flightService.cacheExistingFlightNumbers(
            existingFlightNumbers.map(
              (flight) => flight.flightNumber,
            ),
          );
          // Redirection to home page
          void this.router.navigate(['home']);
        } else {
          throw new Error('Technical error');
        }
      }).catch((error: Error) => {
        if (error.message === 'Authentication failed') {
          /* Error notification showing */
          this.notificationService.showErrorNotification(
            `${this.authenticationFormTitle.toUpperCase()}`,
            `${getErrorNotificationMessage()}`,
          );
        } else if (error.message === 'Technical error') {
          /* Technical error notification showing */
          this.notificationService.showErrorNotification(
            `${getTechnicalErrorTitle()}`,
            `${getTechnicalErrorMessage()}`,
          );
        }
      });
  }
}
