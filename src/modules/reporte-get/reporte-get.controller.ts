
import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ReporteGetService } from './reporte-get.service';
import { Logger } from '@nestjs/common';
import { ParamsTokenFactory } from '@nestjs/core/pipes';

interface EventosRequest {
  fechaInicio?: string;
  fechaFin?: string;
  zona: string;
}
@Controller('api/v1/reporte-get')
export class ReporteGetController {
    private readonly logger = new Logger(ReporteGetController.name);

    //Prueeba con postman
    constructor(private readonly reportGetService: ReporteGetService){}
    @Get()
    getHello(): string {
       // this.logger.log('Hello Worldddd!');
        return this.reportGetService.getHello();
    }


@Post('por-fecha-zona')
async getEventosPorFecha(@Body() body: { fechaInicio: string, fechaFin: string, zona: string }) {
   const { fechaInicio, fechaFin, zona} = body;

  // Aquí puedes filtrar en DB o API
  return this.reportGetService.buscarPorRangoFechas(fechaInicio, fechaFin, zona);
}



}
