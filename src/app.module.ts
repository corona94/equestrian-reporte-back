import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ReporteGetModule } from './modules/reporte-get/reporte-get.module';

@Module({
  imports: [ReporteGetModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
