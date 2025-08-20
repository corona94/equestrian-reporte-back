
import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';    
import { Logger } from '@nestjs/common';




interface IResultadosCounts {
  contadorWD: string;
  contadorE: string;
  contadorR: string;
  contadorNumeros: string;
  contadorHC: string;
  contadorDNS: string;
  contadorDNP: string;
  contadorSin: string;
  total: string;
}

interface IConcurso {
  id: string;
  resultados: IResultadosCounts;
}

interface IEvento {

  nombre: string;
  club: string;
  inicio: string;
  fin: string;
  zona?: string;
  id: string;

}


@Injectable()
export class ReporteGetService {

    private readonly logger = new Logger(ReporteGetService.name);
    constructor(private readonly httpService: HttpService){}

    getHello(): string{
          
        return 'Reporte recibido correctamente afirmativo';
    }









    async getPruebas(ids: string[]): Promise<any[]> {
  try {
    const responses = await Promise.all(
      ids.map(async (id) => {
        const response = await this.httpService
          .get<any>(`https://nest.ecuestre.digital/v1/resultados/byShow/${id}`)
          .toPromise();

        if (!response?.data) {
          this.logger.warn(`No hay datos para ID ${id}`);
          return [];
        }

   

         const normalizedData = Array.isArray(response.data.data)
          ? response.data.data
          : [response.data.data];

        const resultados = normalizedData.flatMap(item =>
          item.results?.map(r => r.result1).flat() || []
        );

          const contadorWD = resultados.filter(r => r === 'WD').length;
  const contadorE = resultados.filter(r => r === 'E').length;
  const contadorR = resultados.filter(r => r === 'R').length;
  const contadorNumeros = resultados.filter(r => /\d/.test(r)).length;
  const contadorHC = resultados.filter(r => r === 'HC').length;
  const contadorDNS = resultados.filter(r => r === 'DNS').length;
  const contadorDNP = resultados.filter(r => r === 'DNP').length;
  const contadorSin = resultados.filter(r => r === '').length;
  const total = (contadorE + contadorR + contadorNumeros + contadorHC + 
                contadorDNS + contadorDNP);

        return {
        id,
        resultados: {
              contadorWD,
      contadorE,
      contadorR,
      contadorNumeros,
      contadorHC,
      contadorDNS,
      contadorDNP,
      contadorSin,
      total
        }
      };

      
       
      })
    );

    // Aplanamos todos los resultados
    return responses.filter(r => r !== null) as IConcurso[];
  } catch (error) {
    this.logger.error(`Error en getTest: ${error.message}`);
    return [];
  }
}


async  buscarPorRangoFechas(fechaInicio: string, fechaFin: string, zona:string): Promise<any> 
  {

    if(!fechaInicio  && !fechaFin)
    {

      const eventos = await this.obtenerEventosPorZona(zona);
      const arregloIds: string[] = eventos.eventos.map(e => e.id.toString());
      const resultados = await this.getPruebas(arregloIds);

      const eventosConResultados = eventos.eventos.map(evento => {
        const resultadoEvento = resultados.find(r => r.id === evento.id);

        return {
          ...evento,                               
          resultados: resultadoEvento ?? null       
          
        };
      });

      return eventosConResultados;
    }
    else
    {

      const resultado = await this.obtenerEventosPorZona(zona);
 if (!resultado.ok) return resultado;

      const FechaInicioPicker = fechaInicio ? new Date(fechaInicio) : null;
      const FechaFinPicker = fechaFin ? new Date(fechaFin) : null;

       const eventos = await this.obtenerEventosPorZona(zona);

  const eventosFiltrados = resultado.eventos.filter(item => {
    const fechaEvento = item.inicio !== 'Fecha no disponible' ? new Date(item.inicio) : null;

    if (!fechaEvento) return false; // descartamos eventos sin fecha válida

    // Solo fecha inicial
    if (FechaInicioPicker && !FechaFinPicker) {
      return fechaEvento >= FechaInicioPicker;
    }

    // Solo fecha final
    if (!FechaInicioPicker && FechaFinPicker) {
      return fechaEvento <= FechaFinPicker;
    }

    
    if (FechaInicioPicker && FechaFinPicker) {
      if (FechaInicioPicker > FechaFinPicker) {
        this.logger.warn('La fecha inicial debe ser menor a la fecha final');
        return false;
      }


      
      return fechaEvento >= FechaInicioPicker && fechaEvento <= FechaFinPicker;
    }

    // Si no hay fechas, retornamos todos
    return true;
  });



      const arregloIds: string[] = eventosFiltrados.map(e => e.id.toString());

      const resultados = await this.getPruebas(arregloIds);

      const eventosConResultados = eventosFiltrados.map(evento => {
        const resultadoEvento = resultados.find(r => r.id === evento.id);

        return {
          ...evento,                               
          resultados: resultadoEvento ?? null       
          
        };
      });

      return eventosConResultados;

    }
 

  }


  async obtenerEventosPorZona(zona: string): Promise<any> {

    let url = 'https://nest.ecuestre.digital/v1/concursos/by-date?desde=01%2F01%2F2025&hasta=08%2F11%2F2025&zona';
    
     if (zona != "todo") {
    url += `=${zona}`;
  }

  try {
    
    const response = await firstValueFrom(this.httpService.get(url));

    // AxiosResponse tiene los datos reales en response.data
    const eventosArray: IEvento[] = Array.isArray(response.data?.data)
      ? response.data.data
      : response.data?.data
      ? [response.data.data]
      : [];

    // Normalizamos los eventos, cuidando que los campos existan
    const eventosFormateados = eventosArray.map(evento => ({
      nombre: evento.nombre ?? 'Sin nombre',
      club: evento.club ?? 'Sin club',
      inicio: evento.inicio ? evento.inicio.toString().split('T')[0] : 'Fecha no disponible',
      fin: evento.fin ? evento.fin.toString().split('T')[0] : 'Fecha no disponible',
      zona: evento.zona ?? 'Zona no definida',
      id: evento.id?.toString() ?? 'Sin ID',
    }));

    // Retornamos el JSON uniforme
    return { ok: true, eventos: eventosFormateados };
  } catch (error) {
    this.logger.error(`Error al obtener eventos: ${error.message}`);
    return { ok: false, error: error.message };
  }
}

}




