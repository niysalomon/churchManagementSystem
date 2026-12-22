import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class ItRoleGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest();
    if (!user || user.otherRole !== 'IT') {
      throw new ForbiddenException(
        'Only users with the IT role can access the Gallery',
      );
    }
    return true;
  }
}

