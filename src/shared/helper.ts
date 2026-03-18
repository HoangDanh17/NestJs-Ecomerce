import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { randomInt } from 'crypto';

export function isUniqueConstraintPrismaError(
  error: any,
): error is PrismaClientKnownRequestError {
  return (
    error instanceof PrismaClientKnownRequestError && error.code === 'P2002'
  );
}
export function isNotFoundPrismaError(
  error: any,
): error is PrismaClientKnownRequestError {
  return (
    error instanceof PrismaClientKnownRequestError && error.code === 'P2025'
  );
}

export const generateOTP = () => {
  return String(randomInt(100000, 1000000));
};
