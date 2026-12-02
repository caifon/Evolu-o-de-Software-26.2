const { z } = require('zod');

const signupSchema = z.object({
  username: z.string().trim().min(3, 'Username deve ter pelo menos 3 caracteres.'),
  email: z.string().trim().email('E-mail inválido.'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres.'),
  firstName: z.string().trim().min(1, 'Nome é obrigatório.'),
  lastName: z.string().trim().min(1, 'Sobrenome é obrigatório.'),
  role: z.enum(['student', 'instructor'], {
    error: 'Perfil deve ser student ou instructor.'
  })
});

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username é obrigatório.'),
  password: z.string().min(1, 'Senha é obrigatória.')
});

const updateProfileSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Nome não pode ser vazio.').optional(),
    lastName: z.string().trim().min(1, 'Sobrenome não pode ser vazio.').optional(),
    email: z.string().trim().email('E-mail inválido.').optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualizar.'
  });

const createCourseSchema = z.object({
  title: z.string().trim().min(3, 'Título do curso deve ter pelo menos 3 caracteres.'),
  topic: z.string().trim().min(2, 'Tópico é obrigatório.'),
  description: z.string().trim().min(10, 'Descrição deve ter pelo menos 10 caracteres.')
});

const updateCourseSchema = createCourseSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Informe ao menos um campo para atualizar.' }
);

const createLessonSchema = z.object({
  number: z.coerce.number().int().min(1, 'Número da aula deve ser inteiro positivo.'),
  title: z.string().trim().min(2, 'Título da aula é obrigatório.'),
  description: z.string().trim().optional().default(''),
  videoType: z.enum(['upload', 'url', 'text']).optional().default('text'),
  videoUrl: z
    .string()
    .trim()
    .refine((val) => !val || /^https?:\/\//i.test(val), 'URL do vídeo deve começar com http:// ou https://')
    .optional()
    .default(''),
  durationSeconds: z.coerce.number().min(0).optional().default(0)
});

module.exports = {
  signupSchema,
  loginSchema,
  updateProfileSchema,
  createCourseSchema,
  updateCourseSchema,
  createLessonSchema
};
