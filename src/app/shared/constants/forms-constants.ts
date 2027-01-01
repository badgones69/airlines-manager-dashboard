/* Form modes */
export const ADD_FORM_MODE = 'ADD';
export const EDIT_FORM_MODE = 'EDIT';
export const DELETE_FORM_MODE = 'DELETE';
export const IMPORT_FORM_MODE = 'IMPORT';

/* Import origins */
export const IMPORT_USERS = 'IMPORT_USERS';
export const IMPORT_HUBS = 'IMPORT_HUBS';
export const IMPORT_DESTINATIONS = 'IMPORT_DESTINATIONS';
export const IMPORT_ROUTES = 'IMPORT_ROUTES';
export const IMPORT_AIRCRAFTS = 'IMPORT_AIRCRAFTS';

/* Forms fields patterns */
export const IDENTITY_PATTERN = String.raw`^[a-zA-Zßñçãáàâäéèêëíìîïõо́òôöúùûüẞÑÇÃÁÀÂÄÉÈÊËÍÌÎÏÕÒÓÔÖÚÙÛÜ'\.]+(?:[ -][a-zA-Zßñçãáàâäéèêëíìîïõо́òôöúùûüẞÑÇÃÁÀÂÄÉÈÊËÍÌÎÏÕÒÓÔÖÚÙÛÜ'\.]+)*$`;
export const LOGIN_PATTERN = String.raw`^([a-zßñçãáàâäéèêëíìîïõо́òôöúùûü]|[a-zßñçãáàâäéèêëíìîïõо́òôöúùûü]-[a-zßñçãáàâäéèêëíìîïõо́òôöúùûü])+\.([a-zßñçãáàâäéèêëíìîïõо́òôöúùûü]|[a-zßñçãáàâäéèêëíìîïõо́òôöúùûü]-[a-zßñçãáàâäéèêëíìîïõо́òôöúùûü])+$`;
export const PASS_WORD_PATTERN =
  '^(?=(?:.*[0-9]){2,})(?=(?:.*[A-ZẞÑÇÃÁÀÂÄÉÈÊËÍÌÎÏÕÒÓÔÖÚÙÛÜ]){2,})(?=(?:.*[a-zßñçãáàâäéèêëíìîïõо́òôöúùûü]){2,})(?=(?:.*[\\[\\]§:*_`|"+(=)&¤<.>?€;!$£%@^#~/{}\\-]){2,}).{16,}$';
export const ICAO_IATA_CODE_PATTERN = '[A-Za-z]{3}';
export const LATITUDE_LONGITUDE_PATTERN = String.raw`^-?\d+([.]\d+)?$`;

/* Forms fields error types */
export const REQUIRED_ERROR = 'required';
export const BLANK_VALUE_ERROR = 'blankValue';
export const MIN_LENGTH_ERROR = 'minlength';
export const MIN_ERROR = 'min';
export const MAX_LENGTH_ERROR = 'maxlength';
export const MAX_ERROR = 'max';
export const PATTERN_ERROR = 'pattern';
export const NOT_IDENTICAL_PASS_WORD_ERROR = 'notIdenticalPassword';
export const IDENTICAL_AIRPORTS_ERROR = 'identicalAirports';
export const UNKNOWN_COUNTRY_ERROR = 'unknownCountry';
export const UNKNOWN_REGION_ERROR = 'unknownRegion';
export const UNKNOWN_AIRPORT_ERROR = 'unknownAirport';
export const UNKNOWN_MANUFACTURER_ERROR = 'unknownManufacturer';
export const UNKNOWN_MODEL_ERROR = 'unknownModel';
