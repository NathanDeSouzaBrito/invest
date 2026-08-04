import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from "@nestjs/common";
import type { Request } from "express";
import type { Observable } from "rxjs";

type ReviewRequest = Omit<Request, "body"> & {
  body: Record<string, unknown>;
};

@Injectable()
export class NormalizeReviewBodyInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<ReviewRequest>();
    const body = request.body;

    if (typeof body.ratings === "string") {
      try {
        body.ratings = JSON.parse(body.ratings) as unknown;
      } catch {
        // O ValidationPipe retorna a mensagem de formato inválido para o cliente.
      }
    }

    if (body.policyAccepted === "true") {
      body.policyAccepted = true;
    }

    if (body.policyAccepted === "false") {
      body.policyAccepted = false;
    }

    return next.handle();
  }
}
