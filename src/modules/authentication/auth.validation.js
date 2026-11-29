import Joi from 'joi';

const password = Joi.string().min(8).max(128).required();
export const signUpSchema = Joi.object({
  firstName: Joi.string().trim().max(50),
  lastName: Joi.string().trim().max(50),
  username: Joi.string().trim().min(3).max(30).pattern(/^[a-zA-Z0-9_.-]+$/).required(),
  email: Joi.string().email().lowercase().required(),
  password,
  gender: Joi.string().valid('male', 'female', 'other').default('other'),
  phone: Joi.string().trim().max(25),
  DOB: Joi.date().max('now').optional()
});
export const loginSchema = Joi.object({ email: Joi.string().email().lowercase().required(), password: Joi.string().required() });
export const googleLoginSchema = Joi.object({ idToken: Joi.string().required() });
export const tokenSchema = Joi.object({ token: Joi.string().required() });
export const refreshSchema = Joi.object({ refreshToken: Joi.string().required() });
export const forgotPasswordSchema = Joi.object({ email: Joi.string().email().lowercase().required() });
export const resetPasswordSchema = Joi.object({ token: Joi.string().required(), password });
