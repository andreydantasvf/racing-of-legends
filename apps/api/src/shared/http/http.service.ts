import { HttpService as AxiosHttpService } from '@nestjs/axios';
import {
  Injectable,
  InternalServerErrorException,
  Logger
} from '@nestjs/common';
import { isAxiosError, type AxiosRequestConfig } from 'axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class HttpService {
  private readonly logger = new Logger(HttpService.name);

  constructor(private readonly http: AxiosHttpService) {}

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await firstValueFrom(this.http.get<T>(url, config));
      return response.data;
    } catch (error) {
      this.handleError(url, error);
    }
  }

  async post<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    try {
      const response = await firstValueFrom(
        this.http.post<T>(url, data, config)
      );
      return response.data;
    } catch (error) {
      this.handleError(url, error);
    }
  }

  async put<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    try {
      const response = await firstValueFrom(
        this.http.put<T>(url, data, config)
      );
      return response.data;
    } catch (error) {
      this.handleError(url, error);
    }
  }

  async patch<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    try {
      const response = await firstValueFrom(
        this.http.patch<T>(url, data, config)
      );
      return response.data;
    } catch (error) {
      this.handleError(url, error);
    }
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await firstValueFrom(this.http.delete<T>(url, config));
      return response.data;
    } catch (error) {
      this.handleError(url, error);
    }
  }

  private handleError(url: string, error: unknown): never {
    if (isAxiosError(error)) {
      this.logger.error(
        `HTTP ${error.response?.status ?? 'ERR'} — ${error.config?.method?.toUpperCase()} ${url}: ${error.message}`
      );
      throw error;
    }
    this.logger.error(`Unexpected error on ${url}: ${String(error)}`);
    throw new InternalServerErrorException('Unexpected HTTP error');
  }
}
