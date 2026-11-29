export interface CreateQrRequest {
  text: string;
}

export type CreateQrValidationErrorResponse = Partial<Record<keyof CreateQrRequest, string>>;
