

import type { Query, Schema } from "mongoose";

export interface SoftDeletable {
  deletedAt?: Date | null;
}


export const softDeletePlugin = (schema: Schema) => {
  schema.add({ deletedAt: { type: Date, default: null, index: true } });

  const excludeDeleted = function (this: Query<unknown, unknown>) {
    if (this.getOptions().withDeleted) return;
    this.where({ deletedAt: null });
  };

  schema.pre(/^find/, excludeDeleted);
  schema.pre(["countDocuments", "distinct", "updateOne", "updateMany"], excludeDeleted);

  schema.pre("aggregate", function () {
    if ((this.options as { withDeleted?: boolean }).withDeleted) return;
    this.pipeline().unshift({ $match: { deletedAt: null } });
  });
};