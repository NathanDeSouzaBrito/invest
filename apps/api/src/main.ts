import { NestFactory } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const port = configService.get<number>("PORT", 3000);
  const frontendUrl = configService.get<string>(
    "FRONTEND_URL",
    "http://localhost:5173",
  );

  app.setGlobalPrefix("api");

  app.enableCors({
    origin: frontendUrl,
  });

  app.enableShutdownHooks();

  await app.listen(port, "0.0.0.0");
}

void bootstrap();
