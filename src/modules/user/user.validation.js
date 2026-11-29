import Joi from 'joi';
export const updateProfileSchema = Joi.object({
  firstName: Joi.string().trim().max(50),
  lastName: Joi.string().trim().max(50),
  username: Joi.string().trim().min(3).max(30).pattern(/^[a-zA-Z0-9_.-]+$/),
  phone: Joi.string().trim().max(25).allow(''),
  gender: Joi.string().valid('male', 'female', 'other'),
  DOB: Joi.date().max('now').allow(null),
  image: Joi.forbidden(),
  coverImage: Joi.forbidden()
});
export const freezeSchema = Joi.object({ frozen: Joi.boolean().required() });
