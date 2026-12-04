import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserRole } from '../enums/domain.enums';

export interface AuthenticatedUser {
  id: string;
  email: string | null;
  phoneNumber?: string;
  role: UserRole;
  firstName: string;
  lastName: string;
}

export const CurrentUser = createParamDecorator(
  (data: keyof AuthenticatedUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as AuthenticatedUser;
    return data ? user?.[data] : user;
  },
);

