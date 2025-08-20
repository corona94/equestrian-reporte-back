
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ReporteGetController } from './reporte-get.controller';
import { ReporteGetService } from './reporte-get.service';

@Module({
  imports: [HttpModule],
  controllers: [ReporteGetController],
  providers: [ReporteGetService],

})
export class ReporteGetModule {}
