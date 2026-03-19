import { Injectable } from '@nestjs/common';
import envConfig from 'src/shared/config';
import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { GoogleAuthStateType } from 'src/routes/auth/auth.model';
import { AuthRepository } from 'src/routes/auth/auth.repo';
import { HashingService } from 'src/shared/services/hashing.service';
import { v4 as uuidv4 } from 'uuid';
import { RoleService } from 'src/routes/auth/roles.service';
import { AuthService } from 'src/routes/auth/auth.service';
@Injectable()
export class GoogleService {
  private oauth2Client: OAuth2Client;
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly hashService: HashingService,
    private readonly roleService: RoleService,
    private readonly authService: AuthService,
  ) {
    this.oauth2Client = new google.auth.OAuth2(
      envConfig.GOOGLE_CLIENT_ID,
      envConfig.GOOGLE_CLIENT_SECRET,
      envConfig.GOOGLE_REDIRECT_URI,
    );
  }

  getAuthorizationUrl({ userAgent, ip }: GoogleAuthStateType) {
    const scopes = [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
    ];
    // Chuyển object sang string base64 an toàn bỏ lên url
    const stateString = Buffer.from(
      JSON.stringify({
        userAgent,
        ip,
      }),
    ).toString('base64');
    const url = this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      include_granted_scopes: true,
      state: stateString,
    });
    return { url };
  }

  async googleCallback({ code, state }: { code: string; state: string }) {
    try {
      let userAgent = 'Unknown';
      let ip = 'Unknown';

      try {
        if (state) {
          const clientInfo = JSON.parse(
            Buffer.from(state, 'base64').toString(),
          ) as GoogleAuthStateType;
          userAgent = clientInfo.userAgent;
          ip = clientInfo.ip;
        }
      } catch (error) {
        console.log('🚀 ~ GoogleService ~ googleCallback ~ error:', error);
      }

      const { tokens } = await this.oauth2Client.getToken(code);
      this.oauth2Client.setCredentials(tokens);

      const oauth2 = google.oauth2({
        auth: this.oauth2Client,
        version: 'v2',
      });

      const { data } = await oauth2.userinfo.get();

      if (!data.email) {
        throw new Error('Không thể lấy thông tin người dùng từ google');
      }

      let user = await this.authRepository.findUniqueUserIncludeRoleName({
        email: data.email,
      });

      // Nếu không có user tức là người mới => Tiến hành đăng ký (Không cần xác thực OTP)
      if (!user) {
        const clienRoleId = await this.roleService.getClientRoleId();
        const randomPassword = uuidv4();
        const hashPassword = await this.hashService.hash(randomPassword);
        user = await this.authRepository.createUserIncludeRole({
          email: data.email,
          name: data.name ?? '',
          password: hashPassword,
          roleId: clienRoleId,
          phoneNumber: '',
          avatar: data.picture ?? null,
        });
      }
      const device = await this.authRepository.createDevice({
        userId: user.id,
        userAgent,
        ip,
      });
      const authToken = await this.authService.generateToken({
        userId: user.id,
        deviceId: device.id,
        roleId: user.roleId,
        roleName: user.role.name,
      });
      return authToken;
    } catch (error) {
      throw new Error('Không thể lấy thông tin người dùng từ google', error);
    }
  }
}
