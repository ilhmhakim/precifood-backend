import { z, ZodType } from 'zod';

const LOCKEDGENE = z
  .object({
    gene_name: z.enum(['makanan_pokok', 'protein', 'sayur', 'minuman']),
    menu_id: z.number().int().positive().optional(),
    menu_index: z.number().int().nonnegative().optional(),
  })
  .refine(
    (gene) => (gene.menu_id === undefined) !== (gene.menu_index === undefined),
    { message: 'Isi salah satu menu_id atau menu_index' }
  );

export class RecommendationValidation {
  static readonly GENERATERECOMMENDATION: ZodType = z
    .object({
      token: z.string(),
      consumer_id: z.string().trim().length(38, 'ID tidak valid'),
      restaurant_id: z.string().trim().length(38, 'ID tidak valid'),
      locked_genes: z
        .array(LOCKEDGENE)
        .max(4, 'Maksimal 4 menu dikunci')
        .optional(),
      excluded_menu_ids: z
        .array(z.number().int().positive())
        .max(200, 'Maksimal 200 menu dihindari')
        .optional(),
    })
    .superRefine((request, ctx) => {
      const lockedGenes = new Set<string>();
      for (const locked of request.locked_genes ?? []) {
        if (lockedGenes.has(locked.gene_name)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['locked_genes'],
            message: `Kategori ${locked.gene_name} dikunci lebih dari sekali`,
          });
        }
        lockedGenes.add(locked.gene_name);
      }
    });

  static readonly GETRECOMMENDATION: ZodType = z.object({
    consumer_id: z
      .string()
      .trim()
      .min(38, 'ID tidak valid')
      .max(38, 'ID tidak valid'),
    restaurant_id: z
      .string()
      .trim()
      .min(38, 'ID tidak valid')
      .max(38, 'ID tidak valid'),
    recommendation_id: z
      .number()
      .positive('Recommendation ID harus bernilai positif')
      .optional(),
  });
}
