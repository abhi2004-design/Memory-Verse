import jwt from 'jsonwebtoken';

export const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    "anylongrandomstring123456789",
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};
