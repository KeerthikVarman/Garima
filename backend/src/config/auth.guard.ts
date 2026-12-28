import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthTokenPayload, GarimaRole, verifyToken } from './security';

export const ROLES_KEY = 'garima_roles';
export const Roles = (...roles: GarimaRole[]) => SetMetadata(ROLES_KEY, roles);

export interface AuthedRequest {
  headers: Record<string, string | string[] | undefined>;
  user?: AuthTokenPayload;
  params: Record<string, string>;
  query: Record<string, string | undefined>;
  body: any;
  method: string;
  url: string;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const authHeader = req.headers.authorization;
    if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Authentication required.');
    }
    const token = authHeader.slice(7).trim();
    const payload = verifyToken(token);
    if (!payload) {
      throw new UnauthorizedException('Invalid or expired session token.');
    }
    req.user = payload;

    const requiredRoles = this.reflector.getAllAndOverride<GarimaRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (requiredRoles && requiredRoles.length > 0 && !requiredRoles.includes(payload.role)) {
      throw new ForbiddenException(`Role ${payload.role} is not authorized for this resource.`);
    }
    return true;
  }
}
