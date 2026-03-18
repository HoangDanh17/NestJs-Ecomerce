import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SharedModule } from 'src/shared/shared.module';
import { AuthModule } from './routes/auth/auth.module';
import { APP_PIPE, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { ZodSerializerInterceptor } from 'nestjs-zod';
import { CustomZodValidationPipe } from 'src/shared/pipes/custom-zod-validation.pipe';
import { ConfigModule } from '@nestjs/config';
import { HttpExceptionFilter } from 'src/shared/filters/http-exception.filter';

@Module({
  imports: [SharedModule, AuthModule, ConfigModule.forRoot()],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useClass: CustomZodValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ZodSerializerInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
