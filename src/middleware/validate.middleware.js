import { AppError } from '../common/utils/app-error.js';

export const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], {
    abortEarly: false,
    stripUnknown: true,
    convert: true
  });
  if (error) {
    return next(new AppError(400, 'Validation failed', error.details.map((item) => item.message)));
  }
  if (source === 'query') req.validatedQuery = value;
  else req[source] = value;
  next();
};
