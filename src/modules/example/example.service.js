import postgres from "../../common/config/db.js";
import ApiError from "../../common/utils/api-error.js";

const createExample = async ({ userId, title, description }) => {
  const query = `
    INSERT INTO examples (user_id, title, description)
    VALUES ($1, $2, $3)
    RETURNING *;
  `;

  const result = await postgres.query(query, [userId, title, description ?? null]);

  return result.rows[0];
};

const getExamples = async ({ userId }) => {
  const query = `
    SELECT *
    FROM examples
    WHERE user_id = $1 AND is_active = true
    ORDER BY created_at DESC;
  `;

  const result = await postgres.query(query, [userId]);

  return result.rows;
};

const getExampleById = async ({ userId, exampleId }) => {
  const query = `
    SELECT *
    FROM examples
    WHERE id = $1 AND user_id = $2 AND is_active = true;
  `;

  const result = await postgres.query(query, [exampleId, userId]);

  if (!result.rows.length) {
    throw ApiError.notfound("Example not found");
  }

  return result.rows[0];
};

const updateExample = async ({ userId, exampleId, title, description }) => {
  const query = `
    UPDATE examples
    SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      updated_at = now()
    WHERE id = $3 AND user_id = $4 AND is_active = true
    RETURNING *;
  `;

  const result = await postgres.query(query, [
    title ?? null,
    description ?? null,
    exampleId,
    userId,
  ]);

  if (!result.rows.length) {
    throw ApiError.notfound("Example not found");
  }

  return result.rows[0];
};

const deleteExample = async ({ userId, exampleId }) => {
  const query = `
    UPDATE examples
    SET is_active = false, updated_at = now()
    WHERE id = $1 AND user_id = $2 AND is_active = true
    RETURNING *;
  `;

  const result = await postgres.query(query, [exampleId, userId]);

  if (!result.rows.length) {
    throw ApiError.notfound("Example not found or already deleted");
  }

  return result.rows[0];
};

export {
  createExample,
  getExamples,
  getExampleById,
  updateExample,
  deleteExample,
};
