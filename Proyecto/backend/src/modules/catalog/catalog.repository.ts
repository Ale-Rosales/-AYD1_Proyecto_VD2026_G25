import type { PoolClient } from 'pg';
import type { CatalogInput } from './catalog.validation.js';
import type { ImageFile } from '../auth/auth.upload.js';

export async function insertPhoto(
  c: PoolClient,
  providerId: string,
  photo: ImageFile,
): Promise<string> {
  const {
    rows: [f],
  } = await c.query(
    'INSERT INTO files(owner_user_id,original_name,mime_type,content) VALUES($1,$2,$3,$4) RETURNING id',
    [providerId, photo.name, photo.mime, photo.content],
  );
  return f.id;
}

export async function insertItem(
  c: PoolClient,
  providerId: string,
  d: CatalogInput,
  photo: ImageFile,
) {
  const f = await insertPhoto(c, providerId, photo);
  const {
    rows: [item],
  } = await c.query(
    `INSERT INTO catalog_items(
      provider_id,
      name,
      description,
      kind,
      specialty_id,
      zone_id,
      duration_minutes,
      price_cents,
      stock,
      photo_file_id
    ) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
    RETURNING id`,
    [
      providerId,
      d.name,
      d.description,
      d.kind,
      d.specialtyId,
      d.zoneId,
      d.durationMinutes,
      d.priceCents,
      d.stock,
      f,
    ],
  );
  return item;
}
