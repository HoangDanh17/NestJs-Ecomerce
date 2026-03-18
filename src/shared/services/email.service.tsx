import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';
import envConfig from 'src/shared/config';
import * as React from 'react';
import { OTPEmail } from 'emails/otp';
import { render } from '@react-email/render';
@Injectable()
export class EmailService {
  private resend: Resend;
  constructor() {
    this.resend = new Resend(envConfig.RESEND_API_KEY);
  }

  async sendOtp(payload: { email: string; code: string }) {
    const html = await render(
      <OTPEmail otpCode={payload.code} title="Mã OTP" />,
    );
    const result = await this.resend.emails.send({
      from: 'Ecommerce <onboarding@resend.dev>',
      to: payload.email,
      subject: 'Mã OTP',
      html: html,
    });
    return result;
  }
}
