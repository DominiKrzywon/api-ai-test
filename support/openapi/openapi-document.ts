export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

export type OpenApiSecurityRequirement = Record<string, string[]>;

export type OpenApiOperation = {
  security?: OpenApiSecurityRequirement[];
};

export type OpenApiDocument = {
  openapi?: string;
  info?: {
    title?: string;
  };
  security?: OpenApiSecurityRequirement[];
  paths?: Record<string, Partial<Record<HttpMethod, OpenApiOperation>>>;
};

export type OpenApiEndpoint = {
  method: HttpMethod;
  path: string;
};

export function hasPath(apiDocs: OpenApiDocument, path: string): boolean {
  return Boolean(apiDocs.paths?.[path]);
}

export function getOperation(
  apiDocs: OpenApiDocument,
  endpoint: OpenApiEndpoint,
): OpenApiOperation | undefined {
  return apiDocs.paths?.[endpoint.path]?.[endpoint.method];
}

export function declaresSecurityScheme(
  security: OpenApiSecurityRequirement[] | undefined,
  schemeName: string,
): boolean {
  return security?.some((requirement) => Object.hasOwn(requirement, schemeName)) ?? false;
}

export function requiresSecurityScheme(
  apiDocs: OpenApiDocument,
  operation: OpenApiOperation | undefined,
  schemeName: string,
): boolean {
  return declaresSecurityScheme(operation?.security ?? apiDocs.security, schemeName);
}
