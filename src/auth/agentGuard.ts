import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AgentGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    let token = request.cookies?.access_token;

    if (!token) {
      const authorization = request.headers.authorization;

      if (typeof authorization === 'string') {
        const [scheme, value] = authorization.split(' ');

        if (scheme.toLowerCase() === 'bearer') {
          token = value;
        }
      }
    }

    if (!token) {
      throw new UnauthorizedException('Unauthorized access');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);

      if (
        payload.role !== 'agent' ||
        !Number.isSafeInteger(Number(payload.sub)) ||
        Number(payload.sub) <= 0
      ) {
        throw new UnauthorizedException('Invalid agent');
      }

      request.user = payload;

      return true;
    } catch {
      throw new UnauthorizedException(
        'Invalid or expired token',
      );
    }
  }
}
