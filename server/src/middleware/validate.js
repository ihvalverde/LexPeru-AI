import { ZodError } from 'zod';
import { ApiError } from '../utils/http.js';

export function validate(schemas) {
  return (req, _res, next) => {
    try {
      for (const key of ['body', 'query', 'params']) {
        const schema = schemas[key];
        if (!schema) continue;
        const parsed = schema.parse(req[key]);
        if (key === 'query') {
          req.validatedQuery = parsed;
        } else {
          req[key] = parsed;
        }
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return next(
          new ApiError(422, 'Datos invalidos.', 'VALIDATION_ERROR',
            error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }))),
        );
      }
      next(error);
    }
  };
}
