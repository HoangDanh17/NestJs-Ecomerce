import { SetMetadata } from '@nestjs/common';
import {
  AuthGuardType,
  AuthType,
  ConditionGuard,
  ConditionGuardType,
} from 'src/shared/constants/auth.constant';

export const AUTH_TYPE_KEY = 'authType';
export type AuthDecoratorPayload = {
  authTypes: AuthType[];
  options: { condition: ConditionGuardType };
};
export const Auth = (
  authTypes: AuthType[],
  options?: { condition: ConditionGuardType },
) => {
  return SetMetadata(AUTH_TYPE_KEY, {
    authTypes,
    options: options ?? { condition: ConditionGuard.AND },
  });
};

export const IsPublic = () => Auth([AuthGuardType.None]);
