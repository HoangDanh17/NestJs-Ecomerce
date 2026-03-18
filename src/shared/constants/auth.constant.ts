export const REQUEST_USER_KEY = 'user';

export const AuthGuardType = {
  Bearer: 'Bearer',
  APIKey: 'APIKey',
  None: 'None',
} as const;

export type AuthType = (typeof AuthGuardType)[keyof typeof AuthGuardType];

export const ConditionGuard = {
  AND: 'and',
  OR: 'or',
} as const;

export type ConditionGuardType =
  (typeof ConditionGuard)[keyof typeof ConditionGuard];

export const UserStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  BLOCKED: 'BLOCKED',
} as const;

export const VerificaionType = {
  REGISTER: 'REGISTER',
  FORGOT_PASSWORD: 'FORGOT_PASSWORD',
} as const;

export type TypeOfVerificaionCodeType =
  (typeof VerificaionType)[keyof typeof VerificaionType];
