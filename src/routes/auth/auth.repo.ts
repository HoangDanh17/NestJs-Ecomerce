import { Injectable } from '@nestjs/common';
import {
  DeviceType,
  RefreshTokenType,
  RoleType,
  VerificationCodeType,
} from 'src/routes/auth/auth.model';
import { TypeOfVerificaionCodeType } from 'src/shared/constants/auth.constant';
import { UserType } from 'src/shared/models/share-user.model';
import { PrismaService } from 'src/shared/services/prisma.service';

@Injectable()
export class AuthRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async createUser(
    data: Pick<
      UserType,
      'email' | 'name' | 'password' | 'phoneNumber' | 'roleId'
    >,
  ): Promise<Omit<UserType, 'password' | 'totpSecret'>> {
    return await this.prismaService.user.create({
      data: data,
      omit: {
        totpSecret: true,
        password: true,
      },
    });
  }

  async createUserIncludeRole(
    data: Pick<
      UserType,
      'email' | 'name' | 'password' | 'phoneNumber' | 'roleId' | 'avatar'
    >,
  ): Promise<UserType & { role: RoleType }> {
    return await this.prismaService.user.create({
      data: data,
      include: {
        role: true,
      },
    });
  }

  async createVerifycationCode(
    payload: Pick<
      VerificationCodeType,
      'email' | 'type' | 'code' | 'expiresAt'
    >,
  ) {
    return this.prismaService.verificationCode.upsert({
      where: {
        email: payload.email,
      },
      create: payload,
      update: {
        code: payload.code,
        expiresAt: payload.expiresAt,
      },
    });
  }

  async findUniqueVerificationCode(
    uniqueValue:
      | { email: string }
      | { id: number }
      | {
          email: string;
          code: string;
          type: TypeOfVerificaionCodeType;
        },
  ): Promise<VerificationCodeType | null> {
    const result = await this.prismaService.verificationCode.findUnique({
      where: uniqueValue,
    });
    return result;
  }

  createRefreshToken(data: {
    token: string;
    userId: number;
    expiresAt: Date;
    deviceId: number;
  }) {
    return this.prismaService.refreshToken.create({
      data,
    });
  }

  createDevice(
    data: Pick<DeviceType, 'userId' | 'userAgent' | 'ip'> &
      Partial<Pick<DeviceType, 'lastActive' | 'isActive'>>,
  ) {
    return this.prismaService.device.create({
      data,
    });
  }

  async findUniqueUserIncludeRoleName(
    uniqueObject: { email: string } | { id: number },
  ): Promise<(UserType & { role: RoleType }) | null> {
    return await this.prismaService.user.findUnique({
      where: uniqueObject,
      include: {
        role: true,
      },
    });
  }

  async findUniqueRefreshTokenIncludeUserRole(uniqueObject: {
    token: string;
  }): Promise<
    (RefreshTokenType & { user: UserType & { role: RoleType } }) | null
  > {
    return await this.prismaService.refreshToken.findUnique({
      where: uniqueObject,
      include: {
        user: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  updateDevice(
    deviceId: number,
    data: Partial<DeviceType>,
  ): Promise<DeviceType> {
    return this.prismaService.device.update({
      where: { id: deviceId },
      data,
    });
  }

  deleteRefreshToken(uniqueObject: {
    token: string;
  }): Promise<RefreshTokenType> {
    return this.prismaService.refreshToken.delete({
      where: uniqueObject,
    });
  }
}
