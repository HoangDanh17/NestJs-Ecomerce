import { Global, Module } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { HashingService } from './services/hashing.service';
import { TokenService } from './services/token.service';
import { JwtModule } from '@nestjs/jwt';
import { AccessTokenGuard } from 'src/shared/guards/access-token.guard';
import { APIKeyGuard } from 'src/shared/guards/api-key.guard';
import { APP_GUARD } from '@nestjs/core';
import { AuthenticationGuard } from 'src/shared/guards/authentication.guard';
import { ShareUserRepository } from 'src/shared/repositories/share-user.repo';
import { EmailService } from 'src/shared/services/email.service';
const shareServices = [
  PrismaService,
  HashingService,
  TokenService,
  ShareUserRepository,
  EmailService,
];
@Global()
@Module({
  imports: [JwtModule],
  providers: [
    ...shareServices,
    AccessTokenGuard,
    APIKeyGuard,
    {
      provide: APP_GUARD,
      useClass: AuthenticationGuard,
    },
  ],
  exports: [...shareServices],
})
export class SharedModule {}
